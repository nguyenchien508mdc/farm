from apps.core.services.base_service import BaseService
from apps.sales.repositories.product.factory import getProductRepository
from typing import Any, Dict, List, Optional
from datetime import datetime, timedelta
from apps.notification.utils.dispatcher import NotificationDispatcher

class ProductService(BaseService):
    slug_fields = ["name"]
    file_fields = ["image"]
    
    upload_fields = ["image"]
    upload_folder = "products"

    def __init__(self, current_user):
        repository = getProductRepository()
        super().__init__(repository, current_user)
        self.dispatcher = NotificationDispatcher(user=current_user, service_class=self.__class__)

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

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["image"]), total
    
    async def _check_warnings(self, data: Dict[str, Any], pk: int = None, send_notification: bool = True) -> bool:
        await super()._check_warnings(data, pk, send_notification)

        has_warning = False

        """Cảnh báo sản phẩm"""
        stock = data.get("stock")
        expiry_date = data.get("expiry_date")
        name = data.get("name")

        try:
            stock = int(stock)
        except (TypeError, ValueError):
            stock = None

        # 🚨 Cảnh báo sản phẩm hết hàng
        if stock == 0:
            has_warning = True
            if send_notification:
                await self.dispatcher.create_notification({
                    "title": "🚨 Sản phẩm hết hàng",
                    "message": f"Sản phẩm '{name}' đã hết hàng",
                    "notification_type": "both",
                })

        # 🚨 Cảnh báo sản phẩm sắp hết hàng
        elif stock is not None and stock <= 10:
            has_warning = True
            if send_notification:
                await self.dispatcher.create_notification({
                    "title": "🛒 Sản phẩm sắp hết",
                    "message": f"Sản phẩm '{name}' sắp hết hàng. Tồn kho: {stock}",
                    "notification_type": "both",
                })

        # 🚨 Cảnh báo sản phẩm sắp hết hạn
        if expiry_date:
            expiry = self._parse_date(expiry_date)
            if expiry and expiry - timedelta(days=15) <= datetime.now().date():
                has_warning = True
                if send_notification:
                    await self.dispatcher.create_notification({
                        "title": "⏰ Sản phẩm sắp hết hạn",
                        "message": f"Sản phẩm '{name}' hết hạn vào {expiry}",
                        "notification_type": "both",
                    })

        return has_warning
