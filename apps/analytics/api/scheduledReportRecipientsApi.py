from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from asgiref.sync import async_to_sync
from apps.core.api.base_view_set import BaseViewSet
from ..services.scheduledReportRecipientsService import ScheduledReportRecipientsService


class ScheduledReportRecipientsViewSet(BaseViewSet):
    permission_classes = [IsAuthenticated]
    service_class = ScheduledReportRecipientsService
    require_farm_id = False