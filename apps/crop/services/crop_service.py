from apps.crop.repositories.crop.factory import get_crop_repository
from apps.core.services.base_service import BaseService
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from apps.notification.utils.dispatcher import NotificationDispatcher

class CropService(BaseService):

    file_fields: List[str] = ['croptype.image']
    set_value_defaults: Dict[str, Any] = {'status': 'planned'}
    soft_delete_fields: Optional[Dict[str, Any]] = {"status": "delete"}
    choice_fields = {'status':['planned','prepared','seedling','growing','flowering','fruiting','harvested','failed','diseased','pest','nutrient_deficiency','water_stress','fertilized','pruned','transplanted','dormant','removed','delete']}
    date_fields =['harvest_date', 'planting_date']
    string_fields = ['variety', 'notes']
    string_length_constraints = {
        'variety': 50, 
        'notes': 250
    }
    float_fields = ['area', 'expected_yield', 'actual_yield']
    float_constraints = {
        'area': (0.0, 99999.0), 
        'expected_yield': (0.0, 99999.0), 
        'actual_yield': (0.0, 99999.0)
    }

    def __init__(self, current_user):
        repository = get_crop_repository()
        super().__init__(repository, current_user)
        self.dispatcher = NotificationDispatcher(user=current_user, service_class=self.__class__)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["croptype.image"]), total
    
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

        # 🚨 Cảnh báo năng suất thấp
        expected_yield = data.get("expected_yield")
        actual_yield = data.get("actual_yield")
        
        try:
            expected_yield = float(expected_yield)
            actual_yield = float(actual_yield)
        except (TypeError, ValueError):
            expected_yield = None
            actual_yield = None

        if expected_yield is not None and actual_yield is not None:
            if actual_yield < expected_yield * 0.7:
                has_warning = True
                if send_notification:
                    await self.dispatcher.create_notification({
                        "title": "⚠️ Năng suất thấp",
                        "message": f"Năng suất thực tế ({actual_yield}) thấp hơn dự kiến ({expected_yield})",
                        "notification_type": "both",
                    })

        return has_warning
