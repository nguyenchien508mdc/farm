# apps/core/api/messaging.py

from typing import List, Optional
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from apps.notification.utils.send_email import send_email
from apps.notification.utils.send_telegram import send_telegram_message
from django.conf import settings

TELEGRAM_FARM_TOKEN = getattr(settings, 'TELEGRAM_FARM_TOKEN', None)
TELEGRAM_FARM_CHAT_ID = getattr(settings, 'TELEGRAM_FARM_CHAT_ID', None)

@api_view(['POST'])
@permission_classes([AllowAny])
def send_email_api(request):
    """
    API gửi email.
    Body JSON:
    {
        "subject": "Tiêu đề",
        "message": "Nội dung email",
        "recipient_list": ["a@example.com", "b@example.com"]
    }
    """
    data = request.data
    subject = data.get('subject')
    message = data.get('message')
    recipient_list = data.get('recipient_list', [])

    if not subject or not message or not recipient_list:
        return Response({"error": "Thiếu subject, message hoặc recipient_list"}, status=400)

    result = send_email(subject, message, recipient_list)
    return Response({"success": result})


@api_view(['POST'])
@permission_classes([AllowAny])
def send_telegram_api(request):
    data = request.data
    message = data.get('message')
    chat_id = data.get('chat_id')
    token = data.get('token')

    if not chat_id: 
        chat_id = TELEGRAM_FARM_CHAT_ID

    if not token:
        token = TELEGRAM_FARM_TOKEN

    if not message:
        return Response({"error": "Thiếu message"}, status=400)
    
    result = send_telegram_message(message, chat_id, token)
    return Response({"success": result})
