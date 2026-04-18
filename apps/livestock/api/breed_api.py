
from ..services.breed_service import BreedService
from apps.core.api.base_view_set import BaseViewSet

class BreedViewSet(BaseViewSet):
    require_permission_check = True
    service_class = BreedService
    require_farm_id = True
    