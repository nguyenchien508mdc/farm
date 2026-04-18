import os
import datetime
import traceback
from threading import Thread
import json
import asyncio
from django.core.files.storage import default_storage
from django.utils.text import slugify
from django.http import HttpResponse, Http404
from django.http import QueryDict
from django.contrib.contenttypes.models import ContentType

from rest_framework import status, mixins, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, DjangoModelPermissions
from django.core.exceptions import ValidationError
from typing import Optional, List, Any
from asgiref.sync import async_to_sync

from apps.core.utils.permissions import RoleBasedPermission
from apps.approval.services.approvalrequest_service import ApprovalRequestService
from apps.notification.services.notification_service import NotificationService
from apps.notification.utils.send_notifications import send_pending_notifications

def extract_form_and_files(request):
    """
    Tách request.data thành 2 phần:
    - `form_data`: dict chứa các trường bình thường
    - `file_data`: dict chứa các trường là file upload
    """
    form_data = {}
    file_data = {}

    for key in request.data:
        value = request.data.get(key)
        if hasattr(value, 'read'):  # đơn giản kiểm tra xem có phải file-like object không
            file_data[key] = value
        else:
            form_data[key] = value

    return form_data, file_data

class BaseViewSet(mixins.ListModelMixin,
                  mixins.RetrieveModelMixin,
                  mixins.CreateModelMixin,
                  mixins.UpdateModelMixin,
                  mixins.DestroyModelMixin,
                  viewsets.GenericViewSet):

    service_class = None
    require_farm_id = False
    require_permission_check = False
    approval_required_actions = {
        'create': False,
        'update': False,
        'partial_update': False,
        'destroy': True,
        'export': False,
    }
    enable_send_notification = True

    def send_notification_in_background(self):
        try:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            loop.run_until_complete(send_pending_notifications(100,self.request.user.id))
            loop.close()
        except Exception as e:
            print(f"❌ Error when sending notifications async: {e}")

    def send_notification_from_data(self, data: dict):
        if not getattr(self, "enable_send_notification", True):
            return
        # Tạo notification
        # notification_service = NotificationService(current_user=self.request.user)
        
        # if 'farm_id' not in data and hasattr(self.request.user, 'current_farm_id'):
        #     data['farm_id'] = self.request.user.current_farm_id
        # if "related_service_name" not in data and self.service_class:
        #     data['related_service_name'] =self.service_class.__name__.removesuffix('Service')
        # async_to_sync(notification_service.create)(data)
        # # Gửi notification luôn
        # Thread(target=self.send_notification_in_background).start()

    def handle_approval_flow(self, action_name, data):
        content = data.copy()
        approval_service = ApprovalRequestService(current_user=self.request.user)

        service_class_path = self.service_class.__module__ + "." + self.service_class.__name__
        data['service_class'] = service_class_path

        response_notes = f"{service_class_path}:{action_name}"

        # 🔍 Tìm xem đã có request pending giống vậy chưa
        existing_requests = async_to_sync(approval_service.repository.filter)({
            "status": "pending",
            "response_notes": response_notes,
        })

        if existing_requests:
            return Response({
                "detail": "Đã tồn tại một yêu cầu phê duyệt đang chờ xử lý cho hành động này."
            }, status=status.HTTP_400_BAD_REQUEST)

        data['action'] = action_name.lower()
        
        # Nếu không trùng, tạo mới
        approval_data = {
            "data": json.dumps(data),
            "requester_id": self.request.user.id,
            "status": "pending",
            "response_notes": response_notes,
            "notes": "Yêu cầu phê duyệt cho hành động " + action_name + "\n Nội dung: \n" + json.dumps(content, indent=2),
        }

        if data.get('farm_id'):
            approval_data["farm_id"] = data['farm_id']

        async_to_sync(approval_service.create)(approval_data)

        if getattr(self, "enable_send_notification", True):
            self.send_notification_from_data({
                "title": f"Yêu cầu phê duyệt: {action_name}",
                "message": f"Người dùng {getattr(self.request.user, 'username', 'Không rõ')} đã gửi yêu cầu phê duyệt hành động: {action_name}.",
            })

        return Response({"detail": "Dữ liệu đã được gửi yêu cầu phê duyệt."}, status=status.HTTP_202_ACCEPTED)

    def get_permissions(self):
        if hasattr(self, 'action'):
            # Lấy permission_classes đã định nghĩa trên action (nếu có)
            try:
                action_permission_classes = self.permission_classes_by_action.get(self.action)
                if action_permission_classes:
                    return [permission() for permission in action_permission_classes]
            except AttributeError:
                pass

        # Mặc định dùng global hoặc view-level permission
        if self.require_permission_check:
            return [IsAuthenticated(), RoleBasedPermission()]

        return super().get_permissions()

    def get_service(self):
        if not self.service_class:
            raise NotImplementedError("service_class chưa được định nghĩa.")
        return self.service_class(current_user=self.request.user)

    def handle_exception(self, exc):
        print("🛑 Exception occurred in BaseViewSet:")
        traceback.print_exc()

        if isinstance(exc, Http404):
            return Response({"error": "Không tìm thấy"}, status=status.HTTP_404_NOT_FOUND)

        elif isinstance(exc, ValueError):
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        elif isinstance(exc, ValidationError):
            if hasattr(exc, "message_dict"):
                return Response(exc.message_dict, status=status.HTTP_400_BAD_REQUEST)
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        return Response({"error": "Lỗi máy chủ nội bộ"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    # Override list
    def list(self, request, *args, **kwargs):
        service = self.get_service()
        try:
            page = int(request.query_params.get('page', 1))
            page_size = int(request.query_params.get('page_size', 10))
            filters = {k: v for k, v in request.query_params.items() if v is not None and k not in ['page', 'page_size', 'format']}
        
            if "__multi__" in filters:
                raw_multi = filters["__multi__"]
                keyword = request.query_params.get("search", "").strip()

                # Nếu không có keyword thì bỏ luôn __multi__, không xử lý nữa
                if not keyword:
                    filters.pop("__multi__")
                else:
                    try:
                        filters["__multi__"] = json.loads(raw_multi)
                        if not (
                            isinstance(filters["__multi__"], list)
                            and all(
                                isinstance(item, (list, tuple))
                                and len(item) == 2
                                and item[0] and item[1]
                                for item in filters["__multi__"]
                            )
                        ):
                            raise ValueError
                    except (json.JSONDecodeError, ValueError):
                        # Tách raw nhưng không bỏ phần rỗng
                        raw_parts = raw_multi.split(",")
                        fields = [p.strip() for p in raw_parts if p.strip()]

                        # fallback bằng search keyword
                        filters["__multi__"] = [[field, f"%{keyword}%"] for field in fields if field]

                    # Nếu sau khi xử lý vẫn rỗng thì xóa
                    if not filters.get("__multi__"):
                        filters.pop("__multi__")

                # Luôn xóa search
                filters.pop("search", None)
            # Thêm header farm id nếu có
            currentFarmId = request.headers.get('X-Farm-Id') or getattr(request, 'current_farm_id', None)
            if currentFarmId is not None:
                try:
                    filters['currentFarmId'] = int(currentFarmId)
                except (ValueError, TypeError):
                    raise ValidationError("X-Farm-Id phải là một số nguyên hợp lệ.")
            data, total = async_to_sync(service.list)(filters=filters, page=page, page_size=page_size)
            # print("data: ", data)
            return Response({
                "data": data,
                "total": total,
                "page": page,
                "page_size": page_size
            })
            
        except Exception as e:
            return self.handle_exception(e)

    # Override retrieve
    def retrieve(self, request, pk=None, *args, **kwargs):
        service = self.get_service()
        try:
            item = async_to_sync(service.get)(pk)
            if not item:
                raise Http404("Không tìm thấy đối tượng.")
            return Response(item)
        except Exception as e:
            return self.handle_exception(e)

    # Override create
    def create(self, request, *args, **kwargs):
        service = self.get_service()
        try:
            data, files = extract_form_and_files(request)

            # Lấy farm_id từ header hoặc attribute request nếu require_farm_id = True
            if getattr(self, "require_farm_id", False):
                # 1. Ưu tiên lấy từ header hoặc request
                current_farm_id = (
                    request.headers.get('X-Farm-Id') 
                    or getattr(request, 'current_farm_id', None)
                )

                if current_farm_id is not None:
                    # header có farm_id → parse
                    try:
                        farm_id = int(current_farm_id)
                    except (ValueError, TypeError):
                        raise ValidationError("X-Farm-Id phải là một số nguyên hợp lệ.")
                    data['farm_id'] = farm_id

                else:
                    # 2. Nếu không có trong header thì kiểm tra trong data
                    farm_id = data.get('farm_id')
                    if farm_id is None:
                        raise ValidationError("Trường 'farm_id' là bắt buộc.")

                    # validate farm_id trong data
                    try:
                        data['farm_id'] = int(farm_id)
                    except (ValueError, TypeError):
                        raise ValidationError("Giá trị 'farm_id' trong dữ liệu phải là số nguyên hợp lệ.")
                
            if hasattr(self, 'approval_required_actions') and self.approval_required_actions.get('create', False):
                return self.handle_approval_flow('create', data)
            
            if not getattr(self, "enable_send_notification", True):
                if 'farm_id' not in data and hasattr(self.request.user, 'current_farm_id'):
                    data['farm_id'] = self.request.user.current_farm_id
                if "related_service_name" not in data and self.service_class:
                    data['related_service_name'] =self.service_class.__name__.removesuffix('Service')
                    
            # data = self.handle_file(data, request.FILES)
            result = async_to_sync(service.create)(data, files)

            if getattr(self, "enable_send_notification", True):
                self.send_notification_from_data({
                    "title": "Thông báo tạo mới",
                    "message": f"Người dùng {getattr(self.request.user, 'username', 'Không rõ')} đã tạo mới dữ liệu {data}.",
                })
            return Response(result, status=status.HTTP_201_CREATED)
        except Exception as e:
            return self.handle_exception(e)

    # Override update (PUT)
    def update(self, request, pk=None, *args, **kwargs):
        service = self.get_service()
        try:
            data, files = extract_form_and_files(request)
            
            if hasattr(self, 'approval_required_actions') and self.approval_required_actions.get('update', False):
                data['id'] = pk
                return self.handle_approval_flow('update', data)
            
            result = async_to_sync(service.update)(pk, data, files)
            if not result:
                raise Http404
            if getattr(self, "enable_send_notification", True):
                self.send_notification_from_data({
                    "title": "Thông báo cập nhật",
                    "message": f"Người dùng {getattr(self.request.user, 'username', 'Không rõ')} đã cập nhật dữ liệu với ID {pk} và dữ liệu {data}.",
                })
            return Response(result)
        except Exception as e:
            return self.handle_exception(e)

    # Override partial_update (PATCH)
    def partial_update(self, request, pk=None, *args, **kwargs):
        service = self.get_service()
        try:
            data, files = extract_form_and_files(request)

            if hasattr(self, 'approval_required_actions') and self.approval_required_actions.get('partial_update', False):
                data['id'] = pk
                return self.handle_approval_flow('partial_update', data)
            
            result = async_to_sync(service.partial_update)(pk, data, files)
            if not result:
                raise Http404
            if getattr(self, "enable_send_notification", True):
                self.send_notification_from_data({
                    "title": "Thông báo cập nhật",
                    "message": f"Người dùng {getattr(self.request.user, 'username', 'Không rõ')} đã cập nhật dữ liệu với ID {pk} và dữ liệu {data}.",
                })
            return Response(result)
        except Exception as e:
            return self.handle_exception(e)

    # Override destroy (DELETE)
    def destroy(self, request, pk=None, *args, **kwargs):
        service = self.get_service()
        try:

            if hasattr(self, 'approval_required_actions') and self.approval_required_actions.get('destroy', False):
                data = async_to_sync(service.get)(pk)
                return self.handle_approval_flow('destroy', data)
            
            async_to_sync(service.delete)(pk)
            if getattr(self, "enable_send_notification", True):
                self.send_notification_from_data({
                    "title": "Thông báo xóa",
                    "message": f"Người dùng {getattr(self.request.user, 'username', 'Không rõ')} đã xóa dữ liệu với ID {pk}.",
                })
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Exception as e:
            return self.handle_exception(e)

    # Custom action: export
    @action(detail=False, methods=['get'], url_path='export')
    def export(self, request, format=None):
        service = self.get_service()
        try:
            filters = {k: v for k, v in request.query_params.items() if v is not None and k not in ['page', 'page_size', 'file_format']}
            if "__multi__" in filters:
                raw_multi = filters["__multi__"]
                keyword = request.query_params.get("search", "").strip()

                # Nếu không có keyword thì bỏ luôn __multi__, không xử lý nữa
                if not keyword:
                    filters.pop("__multi__")
                else:
                    try:
                        filters["__multi__"] = json.loads(raw_multi)
                        if not (
                            isinstance(filters["__multi__"], list)
                            and all(
                                isinstance(item, (list, tuple))
                                and len(item) == 2
                                and item[0] and item[1]
                                for item in filters["__multi__"]
                            )
                        ):
                            raise ValueError
                    except (json.JSONDecodeError, ValueError):
                        # Tách raw nhưng không bỏ phần rỗng
                        raw_parts = raw_multi.split(",")
                        fields = [p.strip() for p in raw_parts if p.strip()]

                        # fallback bằng search keyword
                        filters["__multi__"] = [[field, f"%{keyword}%"] for field in fields if field]

                    # Nếu sau khi xử lý vẫn rỗng thì xóa
                    if not filters.get("__multi__"):
                        filters.pop("__multi__")

                # Luôn xóa search
                filters.pop("search", None)

            currentFarmId = request.headers.get('X-Farm-Id') or getattr(request, 'current_farm_id', None)
            if currentFarmId is not None:
                filters['currentFarmId'] = int(currentFarmId)

            export_format = request.query_params.get("file_format", "json").lower()
            
            if export_format == "csv":
                csv_content = async_to_sync(service.export_csv)(filters=filters)
                if not csv_content:
                    return Response({"detail": "Không có dữ liệu để export"}, status=204)
                response = HttpResponse(csv_content, content_type='text/csv')
                filename = f"export_{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}.csv"
                response['Content-Disposition'] = f'attachment; filename="{filename}"'
                return response

            elif export_format == "json":
                json_content = async_to_sync(service.export_json)(filters=filters)
                response = HttpResponse(json_content, content_type='application/json')
                filename = f"export_{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}.json"
                response['Content-Disposition'] = f'attachment; filename="{filename}"'
                return response

            elif export_format in ["xlsx", "excel"]:
                excel_content = async_to_sync(service.export_excel)(filters=filters)
                if not excel_content:
                    return Response({"detail": "Không có dữ liệu để export"}, status=204)
                response = HttpResponse(
                    excel_content,
                    content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                )
                filename = f"export_{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}.xlsx"
                response['Content-Disposition'] = f'attachment; filename="{filename}"'

                if getattr(self, "enable_send_notification", True):
                    self.send_notification_from_data({
                        "title": "Thông báo export dữ liệu",
                        "message": f"Người dùng {getattr(self.request.user, 'username', 'Không rõ')} đã xuất dữ liệu với định dạng {export_format}.",
                    })
                    
                return response

            else:
                return Response({"detail": f"Định dạng '{export_format}' không được hỗ trợ"}, status=400)

        except Exception as e:
            return self.handle_exception(e)

    @action(detail=False, methods=['post'], url_path='import-file')
    def import_file(self, request):
        try:
            file = request.FILES.get('file')
            if not file:
                return Response({"detail": "File không được để trống"}, status=400)
            
            file_type = request.data.get('file_type', None)
            if not file_type:
                # Nếu không truyền type, lấy từ extension file
                file_type = file.name.split('.')[-1].lower()

            service = self.get_service()
            file_bytes = file.read()

            result = async_to_sync(service.import_file)(file_bytes=file_bytes, file_type=file_type)
            return Response({"detail": "Import thành công", "result": result})

        except Exception as e:
            return self.handle_exception(e)
        
    @action(detail=False, methods=['get'], url_path='check-all-warnings')
    def check_all_warnings(self, request):
        service = self.get_service()

        limit = request.query_params.get("limit", 1000)
        order_by = request.query_params.get("order_by", "-id")
        send_notification = request.query_params.get("send_notification", "false").lower() == "true"
        use_farm_id = request.query_params.get("use_farm_id", "true").lower() == "true"

        try:
            limit = int(limit)
        except ValueError:
            limit = 1000

        filters = {}
        if use_farm_id:
            farm_id = request.user.current_farm_id
            if not farm_id:
                return Response({"detail": "Farm ID không xác định."}, status=400)
            filters["farm_id"] = farm_id

        warning_records = async_to_sync(service.check_all_warnings)(
            filters=filters,
            limit=limit,
            order_by=order_by,
            send_notification=send_notification
        )

        return Response({
            "message": f"✅ Đã kiểm tra cảnh báo cho {limit} bản ghi gần nhất",
            "data": warning_records
        })
    
    @action(detail=False, methods=['get', 'post'], url_path='table-info')
    def table_info(self, request):
        """
        Trả về metadata bảng: cột, kiểu, PK, FK, unique, nullable
        """
        service = self.get_service()
        info = async_to_sync(service.get_table_info)() 
        return Response(info)
