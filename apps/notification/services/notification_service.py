from typing import List, Optional, Dict, Tuple, Any
from apps.core.services.base_service import BaseService
from apps.notification.repositories.notification.factory import get_notification_repository
import asyncio
from django.utils.timezone import now

class NotificationService(BaseService):
    def __init__(self, current_user):
        repository = get_notification_repository()
        super().__init__(repository, current_user)

        self.boolean_fields = ['is_read']
        self.date_fields = ['sent_at', 'expiration_date', 'created_at']
        self.string_fields = ['title', 'message', 'related_service_name', 'related_object_name', 'error_message', 'action_url']
        self.integer_fields = ['related_object_id']
        self.url_fields = ['action_url']
        self.set_value_defaults = {
            'notification_type': 'email',
            'status': 'pending',
            'priority': 'normal',
            'is_read': 0
        }
    
    async def get_pending_notifications(self, limit: int = 100) -> List[Dict]:
        filters = {"status": "pending"}
        return await self.repository.filter(filters=filters, order_by="created_at", limit=limit)

    async def send_and_update_status(self, notification):
        from apps.notification.utils.send_notifications import send_notification
        try:
            # Gọi trực tiếp await trong hàm async
            await send_notification(notification)

            notification_id = getattr(notification, 'id', None) or notification.get('id')

            # Cập nhật trạng thái khi gửi thành công qua phương thức update
            await self.update(
                notification_id,
                {
                    "status": "sent",
                    "sent_at": now(),
                    "error_message": ""
                }
            )

        except Exception as e:
            notification_id = getattr(notification, 'id', None) or notification.get('id')
            await self.update(
                notification_id,
                {
                    "status": "failed",
                    "sent_at": now(),
                    "error_message": str(e)
                }
            )
            raise e


