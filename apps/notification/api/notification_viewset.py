from apps.core.api.base_view_set import BaseViewSet
from apps.notification.services.notification_service import NotificationService
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
import asyncio
from asgiref.sync import async_to_sync
from threading import Thread

class NotificationApiViewSet(BaseViewSet):
    require_permission_check = True
    service_class = NotificationService
    enable_send_notification = False
    permission_classes_by_action = {
        'send_notification': [IsAuthenticated],
    }

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated], url_path='send_notification')
    def send_notification(self, request, pk=None):
        notification = async_to_sync(self.get_service().get)(pk)
        if not notification:
            return Response({"error": f"Notification with id={pk} not found."}, status=404)

        def send_task():
            try:
                async_to_sync(self.get_service().send_and_update_status)(notification)
            except Exception as e:
                print(f"❌ Error when sending notifications async: {e}")

        Thread(target=send_task).start()
        return Response({"message": "Notification sending started."})

