from typing import List, Optional, Dict, Tuple, Any
from datetime import datetime
import json
from importlib import import_module
from apps.core.services.base_service import BaseService
from apps.approval.repositories.approval_request.factory import get_approval_request_repository

class ApprovalRequestService(BaseService):
    set_value_defaults = {
        "status": "pending",
        "notes": "",
        "response_notes": "",
        "approval_date": datetime.now().date(),
        "request_date": datetime.now().date(),
    }

    # Các trường để chuẩn hóa
    date_fields = ["request_date", "approval_date"]
    string_fields = ["notes", "response_notes"]
    choice_fields = {
        "status": ["pending", "approved", "rejected", "changes_requested"]
    }
    file_fields = ["ff.logo"]

    def __init__(self, current_user):
        repository = get_approval_request_repository()
        super().__init__(repository, current_user)
        self.current_user = current_user

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["ff.logo"]), total

    async def approve_request(self, pk: int) -> Optional[Dict]:
        # Lấy ApprovalRequest theo pk
        approval_request = await self.repository.get(pk)
        if not approval_request:
            raise ValueError(f"ApprovalRequest with id={pk} not found")

        # Lấy raw_data từ approval_request['data'], có thể là dict hoặc string JSON
        raw_data = approval_request.get("data", {}) or {}

        if isinstance(raw_data, str):
            try:
                data = json.loads(raw_data)
            except json.JSONDecodeError:
                data = {}
        else:
            data = raw_data

        # Lấy service_class, import và khởi tạo service
        service_path = data.pop('service_class', None)
        if not service_path:
            raise ValueError("Missing 'service_class' in approval request data")

        module_path, class_name = service_path.rsplit(".", 1)
        module = import_module(module_path)
        ServiceClass = getattr(module, class_name)
        service_instance = ServiceClass(current_user=self.current_user)

        # Lấy action từ data hoặc từ trường response_notes của approval_request (nếu bạn lưu action ở đó)
        action = data.get('action')
        obj_id = data.pop('id', None)

        # Thực hiện hành động tương ứng
        if action == 'create':
            result = await service_instance.create(data)
        elif action == 'update':
            if not obj_id:
                raise ValueError("Missing 'id' in data for update action")
            result = await service_instance.update(obj_id, data)
        elif action == 'partial_update':
            if not obj_id:
                raise ValueError("Missing 'id' in data for partial_update action")
            result = await service_instance.partial_update(obj_id, data)
        elif action == 'destroy':
            if not obj_id:
                raise ValueError("Missing 'id' in data for destroy action")
            result = await service_instance.delete(obj_id)
        else:
            # Nếu không có action hợp lệ, hoặc không cần thao tác, có thể chỉ cập nhật trạng thái
            result = None

        # Cập nhật trạng thái ApprovalRequest thành approved
        approval_data = {
            "status": "approved",
            "approval_date": datetime.now(),
        }
        updated_approval = await self.partial_update(pk, approval_data)

        await self.repository.delete(pk)

        return updated_approval

    async def reject_request(self, pk: int) -> Optional[Dict]:
        """
        Từ chối yêu cầu.
        """
        data = {
            "status": "rejected",
        }
        
        updated = await self.partial_update(pk, data)

        await self.repository.delete(pk)

        return updated