from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import action
from asgiref.sync import async_to_sync
from django.core.mail import send_mail
import json
from rest_framework.exceptions import APIException
from apps.core.services.user_service import UserService
from apps.core.api.base_view_set import BaseViewSet

class UserViewSet(BaseViewSet):
    require_permission_check = True
    service_class = UserService
    permission_classes_by_action = {
        'password_reset': [AllowAny],
        'password_reset_confirm': [AllowAny],
        'register': [AllowAny],
        'me': [IsAuthenticated],
    }

    # @action(detail=False, methods=["get"], url_path="free")
    # def free_users(self, request):
    #     try:
    #         service = UserService(current_user=request.user)
    #         users = async_to_sync(service.list_free_users)()
    #         return Response(users)
    #     except Exception as e:
    #         return self.handle_exception(e)
    @action(detail=False, methods=["get"], url_path="free")
    def free_users(self, request):
        try:
            service = UserService(current_user=request.user)
            filters = request.query_params.dict()

            # Xử lý __multi__ (chuyển từ string -> list nếu cần)
            multi = request.query_params.getlist("__multi__")
            if multi:
                try:
                    filters["__multi__"] = [json.loads(item) for item in multi]
                except Exception:
                    # fallback, giả sử multi là một chuỗi 'username,name'
                    filters["__multi__"] = [(field.strip(), "") for field in multi[0].split(",") if field.strip()]

            page = int(request.query_params.get("page", 1))
            limit = int(request.query_params.get("limit", 20))

            users = async_to_sync(service.list_free_users)(filters, page, limit)
            return Response({"data":users, "page": page, "limit": limit})
        except Exception as e:
            return self.handle_exception(e)
        
    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated], url_path="me")
    def me(self, request):
        try:
            user = request.user

            return Response({
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "address": getattr(user, "address", None),
                "first_name": user.first_name,
                "last_name": user.last_name,
                "phone_number": getattr(user, "phone_number", None),
                "role": getattr(user, "role", None),
                "date_joined": user.date_joined,
                "last_login": user.last_login,
                "is_active": user.is_active,
                "is_online": user.is_online,
                "date_of_birth": getattr(user, "date_of_birth", None),
                "current_farm_id": user.current_farm.id if user.current_farm else None,
            })
        except Exception as e:
            print("🔥 Lỗi trong /users/me/:", str(e))
            return Response({"detail": "Lỗi server khi lấy thông tin user."}, status=500)

    @action(detail=False, methods=["post"], permission_classes=[AllowAny], url_path="register")
    def register(self, request):
        try:
            data = request.data.copy()
            if 'password' not in data:
                return Response({"password": "Mật khẩu không được bỏ trống."}, status=400)

            service = UserService(current_user=None)
            user = async_to_sync(service.create)(data)
            return Response(user, status=status.HTTP_201_CREATED)
        except Exception as e:
            return self.handle_exception(e)

    @action(detail=False, methods=["post"], url_path="password-change")
    def change_password(self, request):
        try:
            data = request.data
            service = self.get_service()
            async_to_sync(service.change_password)(
                request.user.id,
                data.get("old_password"),
                data.get("new_password1"),
                data.get("new_password2")
            )
            return Response({"detail": "Mật khẩu đã được thay đổi thành công."})
        except Exception as e:
            return self.handle_exception(e)

    @action(detail=False, methods=["post"], permission_classes=[AllowAny], url_path="password-reset")
    def password_reset(self, request):
        try:
            email = request.data.get("email")
            if not email:
                return Response({"email": "Vui lòng nhập email."}, status=400)

            service = self.get_service()
            user = async_to_sync(service.get_by_email)(email)
            if not user:
                return Response({"detail": "Không tìm thấy người dùng với email này."}, status=400)

            reset_url = async_to_sync(service.generate_password_reset_link)(user, request)
            try:
                send_mail(
                    subject="Đặt lại mật khẩu",
                    message=f"Nhấp vào liên kết để đặt lại mật khẩu: {reset_url}",
                    from_email=None,
                    recipient_list=[email],
                )
            except Exception as e:
                print(f"Failed to send password reset mail: {e}")
                
            return Response({"detail": "Đường dẫn đặt lại mật khẩu đã được gửi."})
        except Exception as e:
            return self.handle_exception(e)

    @action(detail=False, methods=["post"], permission_classes=[AllowAny], url_path="password-reset-confirm")
    def password_reset_confirm(self, request):
        try:
            data = request.data
            token = data.get("token")
            password1 = data.get("new_password1")
            password2 = data.get("new_password2")

            if not all([token, password1, password2]):
                return Response({"detail": "Thiếu dữ liệu."}, status=400)
            if password1 != password2:
                return Response({"new_password2": ["Mật khẩu xác nhận không khớp."]}, status=400)

            service = self.get_service()
            success = async_to_sync(service.confirm_password_reset)(token, password1)
            if not success:
                return Response({"token": ["Token không hợp lệ hoặc đã hết hạn."]}, status=400)

            return Response({"detail": "Mật khẩu đã được thay đổi thành công."})
        except Exception as e:
            return self.handle_exception(e)
