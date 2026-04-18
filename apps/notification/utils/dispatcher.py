# apps/notification/utils/dispatcher.py

from threading import Thread
from asgiref.sync import async_to_sync
from apps.notification.services.notification_service import NotificationService
from apps.notification.utils.send_notifications import send_pending_notifications


class NotificationDispatcher:
    def __init__(self, user=None, service_class=None):
        self.user = user
        self.service_class = service_class

    async def create_notification(self, data: dict):
        # Bổ sung các field mặc định nếu thiếu
        if 'farm_id' not in data and hasattr(self.user, 'current_farm_id'):
            data['farm_id'] = self.user.current_farm_id

        if 'related_service_name' not in data and self.service_class:
            data['related_service_name'] = self.service_class.__name__.removesuffix("Service")

        # Tạo notification với status = 'pending'
        notification_service = NotificationService(current_user=self.user)
        await notification_service.create(data)

        # Gọi xử lý gửi async trong thread mới
        Thread(target=self._send_in_background).start()

    def _send_in_background(self):
        import asyncio
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        loop.run_until_complete(send_pending_notifications(user_id=self.user.id if self.user else None))
        loop.close()
