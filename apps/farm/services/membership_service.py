# apps/farm/services/membership_service.py

from typing import List, Optional, Dict, Any
from datetime import datetime
from apps.core.services.base_service import BaseService
from apps.farm.repositories.membership.factory import get_membership_repository


class FarmMembershipService(BaseService):
    boolean_fields = ['can_approve', 'is_active']
    date_fields = ['joined_date']
    set_value_defaults = {'joined_date': datetime.now().date()}
    choice_fields = {'role':['manager', 'assistant_manager', 'field_supervisor', 'farmer', 'sales']}
    
    def __init__(self, current_user):
        repository = get_membership_repository()
        super().__init__(repository, current_user)
        self.current_user = current_user

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["user.profile_picture","farm.logo"]), total
    
    async def create(self, data: Dict[str, Any], files=None, skip_user_update=False) -> Dict:
        user_id = data.get("user_id")
        if user_id and not skip_user_update:  # ⭐ Kiểm tra cờ
            from apps.core.services.user_service import UserService
            user_service = UserService(current_user=self.current_user)
            user = await user_service.get(user_id)
            if "current_farm_id" in user and user["current_farm_id"] == data["farm_id"]:
                raise ValueError("User đã thuộc trang trại này")
            else:
                # ⭐ Truyền cờ để ngăn đệ quy
                await user_service.update(user["id"], {
                    "current_farm_id": data["farm_id"]
                }, skip_membership=True)
                    
        return await super().create(data, files)
    
    async def update(self, pk: int, data: Dict[str, Any], files=None) -> Optional[Dict]:
        return await super().update(pk, data, files)
        
    async def partial_update(self, pk: int, data: Dict[str, Any], files=None) -> Optional[Dict]:
        return await super().partial_update(pk, data, files)
        
    async def delete(self, pk: int) -> None:
        # print(f"Đang xóa member với id={pk}")

        # Lấy thông tin member trước khi xóa
        member = await self.get(pk)
        if not member:
            print(f"Member id={pk} không tồn tại.")
            return

        # Thực hiện xóa
        result = await super().delete(pk)
        # print(f"Thông tin member trước khi xóa: id={member['id']}, user_id={member['user_id']}")
        # print(f"Kết quả xóa: {result}")  # thường result=None

        # Cập nhật user liên quan
        try:
            from apps.core.services.user_service import UserService
            user_service = UserService(current_user=self.current_user)
            user = await user_service.update(
                member["user_id"],
                {"current_farm_id": None},
                skip_membership=True
            )
            # print(f"User {member['user_id']} đã được cập nhật current_farm_id=None")
        except Exception as e:
            print(f"Lỗi khi cập nhật user: {e}")
