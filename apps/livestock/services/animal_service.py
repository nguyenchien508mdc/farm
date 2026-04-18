from typing import Optional, List, Dict, Tuple, Any
from datetime import datetime
from apps.livestock.repositories.animal.factory import get_animal_repository
from apps.core.services.base_service import BaseService
from apps.notification.utils.dispatcher import NotificationDispatcher

class AnimalService(BaseService):
    file_fields = ["animal_type.image"]
    date_fields = ['acquisition_date', 'birth_date']
    set_value_defaults ={'acquisition_date': datetime.now().date(), 'status': 'active', 'acquisition_source': 'unknown'}
    choice_fields = {
        "status": ['active', 'healthy', 'sold', 'deceased', 'sick', 'retired', 'other',],
        "gender": ["male", "female"]
    }
    def __init__(self, current_user):
        super().__init__(get_animal_repository(), current_user)
        self.dispatcher = NotificationDispatcher(user=current_user, service_class=self.__class__)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["animal_type.image"]), total
    
    async def create(self, data: Dict[str, Any], files=None) -> Dict:
        result = await super().create(data, files)
        await self._check_warnings(result, pk=result.get("id"))
        return result

    async def update(self, pk: int, data: Dict[str, Any], files=None) -> Optional[Dict]:
        result = await super().update(pk, data, files)
        if result:
            await self._check_warnings(result, pk=pk)
        return result

    async def partial_update(self, pk: int, data: Dict[str, Any], files=None) -> Optional[Dict]:
        result = await super().partial_update(pk, data, files)
        if result:
            await self._check_warnings(result, pk=pk)
        return result

    async def delete(self, pk: int) -> None:
        return await super().delete(pk)

    async def get(self, pk: int) -> Optional[Dict]:
        return await super().get(pk)
    
    async def _check_warnings(self, data: Dict[str, Any], pk: int = None, send_notification: bool = True) -> bool:
        await super()._check_warnings(data, pk)

        has_warning = False

        """Kiểm tra các điều kiện cần gửi cảnh báo"""
        status = data.get("status")
        birth_date = data.get("birth_date")
        acquisition_date = data.get("acquisition_date")

        birth = self._parse_date(birth_date)
        acquisition = self._parse_date(acquisition_date)

        # 🚨 1. Cảnh báo nếu trạng thái là "deceased" hoặc "sick"
        if status in ["deceased", "sick"]:
            has_warning = True
            if send_notification:
                title = "🐄 Cảnh báo tình trạng vật nuôi"
                message = f"Vật nuôi có tình trạng: {status.upper()}"
                await self.dispatcher.create_notification({
                    "title": title,
                    "message": message,
                    "notification_type": "both",
                })

        # 🚨 2. Cảnh báo nếu ngày sinh sau ngày nhập
        if birth and acquisition and birth > acquisition:
            has_warning = True
            if send_notification:
                await self.dispatcher.create_notification({
                    "title": "⚠️ Ngày sinh sau ngày nhập",
                    "message": f"Vật nuôi có ngày sinh ({birth}) sau ngày nhập về ({acquisition})",
                    "notification_type": "both",
                })

        return has_warning

