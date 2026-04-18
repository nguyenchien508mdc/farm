from apps.core.api.base_view_set import BaseViewSet
from apps.farm.services.document_service import DocumentService
from apps.farm.models import FarmMembership
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsFarmAdminManagerOrAsst(BasePermission):
    ALLOWED_ROLES = ['admin', 'manager', 'assistant_manager']

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        farm = getattr(obj, 'farm', None) or obj
        try:
            membership = FarmMembership.objects.get(farm=farm, user=request.user, is_active=True)
        except FarmMembership.DoesNotExist:
            return False
        if request.method in SAFE_METHODS:
            return True
        return membership.role in self.ALLOWED_ROLES


class FarmDocumentAPIView(BaseViewSet):
    service_class = DocumentService
    require_permission_check = True
    require_farm_id = True



