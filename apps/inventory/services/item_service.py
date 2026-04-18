from typing import Any, Dict, List, Optional, Tuple
from datetime import datetime, timedelta
from asgiref.sync import sync_to_async
from django.core.files.storage import default_storage

from apps.core.services.base_service import BaseService
from apps.inventory.repositories.item.factory import get_item_repository
from apps.notification.utils.dispatcher import NotificationDispatcher

class ItemService(BaseService):
    string_fields = ['name', 'description', 'storage_conditions']
    string_length_constraints = {
        'name': 50, 
        'description': 250, 
        'storage_conditions': 250
    }
    choice_fields = {
        'unit': ['kg', 'l', 'g', 'ml', 'unit'],
        'item_type': ['seed', 'fertilizer', 'pesticide', 'feed', 'vaccine', 'medicine', 'tool', 'equipment', 'other']
    }
    float_fields = ['current_stock', 'min_stock_level']
    float_constraints = {
        'current_stock': (0.0, 9999.0), 
        'min_stock_level': (0.0, 9999.0)
    }
    def __init__(self, current_user):
        repository = get_item_repository()
        super().__init__(repository, current_user)
        self.dispatcher = NotificationDispatcher(user=current_user, service_class=self.__class__)

    # async def list(self, filters=None, page=1, page_size=10, order_by="id"):
    #     data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        # return super().enrich_media_urls(data, fields=["animal_type.image"]), total
    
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
        await super()._check_warnings(data, pk, send_notification)

        has_warning = False

        current_stock = data.get("current_stock")
        min_stock_level = data.get("min_stock_level")
        expiry_date = data.get("expiry_date")
        name = data.get("name")

        try:
            current_stock = float(current_stock)
            min_stock_level = float(min_stock_level)
        except (TypeError, ValueError):
            current_stock = None
            min_stock_level = None

        # Cảnh báo tồn kho thấp
        if current_stock is not None and min_stock_level is not None:
            if current_stock <= min_stock_level:
                has_warning = True
                if send_notification:
                    await self.dispatcher.create_notification({
                        "title": "📦 Tồn kho thấp",
                        "message": f"Vật tư {name} sắp hết. Tồn kho: {current_stock}",
                        "notification_type": "both",
                    })

        # Cảnh báo hết hàng
        if current_stock == 0:
            has_warning = True
            if send_notification:
                await self.dispatcher.create_notification({
                    "title": "🚨 Hết hàng",
                    "message": f"Vật tư {name} đã hết hàng",
                    "notification_type": "both",
                })

        # Cảnh báo hết hạn (30 ngày trước)
        if expiry_date:
            expiry = self._parse_date(expiry_date)
            if expiry and expiry - timedelta(days=30) <= datetime.now().date():
                has_warning = True
                if send_notification:
                    await self.dispatcher.create_notification({
                        "title": "⏰ Vật tư sắp hết hạn",
                        "message": f"Vật tư {name} sẽ hết hạn vào {expiry}",
                        "notification_type": "both",
                    })

        return has_warning
