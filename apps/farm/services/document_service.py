from typing import Any, Dict, List, Optional

from apps.farm.repositories.document.factory import get_document_repository
from apps.core.services.base_service import BaseService
from datetime import datetime, timedelta
from apps.notification.utils.dispatcher import NotificationDispatcher

class DocumentService(BaseService):
    file_fields = ["file"]
    boolean_fields = ["is_active"]
    choice_fields = {'document_type':['license', 'certificate', 'contract', 'report', 'plan', 'other']}
    string_fields = ['title', 'description']
    string_length_constraints = {
        'title': 120,
        'description': 250
    }
    date_fields = ['issue_date', 'expiry_date']

    upload_fields = ["file"]  
    upload_folder = "farm_documents"

    def __init__(self, current_user: Any):
        super().__init__(get_document_repository(), current_user)
        self.dispatcher = NotificationDispatcher(user=current_user, service_class=self.__class__)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["file"]), total
    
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

        expiry_date = data.get("expiry_date")
        document_type = data.get("document_type")
        title = data.get("title")

        if not expiry_date or not document_type or not title:
            return has_warning

        expiry = self._parse_date(expiry_date)
        if not expiry:
            return has_warning

        today = datetime.now().date()

        # 🚨 Tài liệu quan trọng đã hết hạn (ưu tiên)
        if expiry < today and document_type in ["license", "certificate", "permit"]:
            has_warning = True
            if send_notification:
                await self.dispatcher.create_notification({
                    "title": "🚨 Tài liệu quan trọng đã hết hạn",
                    "message": f"{document_type}: '{title}' đã hết hạn từ {expiry}",
                    "notification_type": "both",
                })

        # 📄 Tài liệu sắp hết hạn (30 ngày trước)
        elif today <= expiry <= today + timedelta(days=30):
            has_warning = True
            if send_notification:
                await self.dispatcher.create_notification({
                    "title": "📄 Tài liệu sắp hết hạn",
                    "message": f"{document_type}: '{title}' hết hạn vào {expiry}",
                    "notification_type": "both",
                })

        return has_warning


