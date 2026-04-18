from rest_framework.permissions import BasePermission, SAFE_METHODS
from asgiref.sync import async_to_sync

from apps.core.api.base_view_set import BaseViewSet
from apps.farm.services.membership_service import FarmMembershipService


class IsFarmAdminManagerOrAsst(BasePermission):
    ALLOWED_ROLES = ['admin', 'manager', 'assistant_manager']

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True

        farm_id = getattr(obj, 'farm_id', None) or obj.get('farm_id', None)
        if farm_id is None:
            return False  

        user_id = request.user.id

        from apps.farm.repositories.membership.factory import get_membership_repository
        repo = get_membership_repository()

        membership = async_to_sync(repo.get_by_user_farm)(user_id=user_id, farm_id=farm_id)
        if not membership:
            return False

        if request.method in SAFE_METHODS:
            return True

        return membership['role'] in self.ALLOWED_ROLES


class FarmMembershipAPIView(BaseViewSet):
    require_permission_check = True
    service_class = FarmMembershipService
    require_farm_id = True

