from apps.core.api.base_view_set import BaseViewSet
from apps.approval.services.approvalrequest_service import ApprovalRequestService
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from asgiref.sync import async_to_sync

class ApprovalRequestApiViewSet(BaseViewSet):
    require_permission_check = True
    service_class = ApprovalRequestService
    require_farm_id = True
    approval_required_actions = {
        'create': False,
        'update': False,
        'partial_update': False,
        'destroy': False,
        'export': False,
    }

    @action(detail=True, methods=["post"], url_path="approve")
    def approve(self, request, pk=None):
        try:
            service = self.get_service()
            result = async_to_sync(service.approve_request)(pk)
            return Response(result)
        except Exception as e:
            return self.handle_exception(e)

    @action(detail=True, methods=["post"], url_path="reject")
    def reject(self, request, pk=None):
        try:
            service = self.get_service()
            result = async_to_sync(service.reject_request)(pk)
            return Response(result)
        except Exception as e:
            return self.handle_exception(e)