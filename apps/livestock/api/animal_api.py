from apps.core.api.base_view_set import BaseViewSet
from ..services.animal_service import AnimalService


class AnimalViewSet(BaseViewSet):
    require_permission_check = True
    service_class = AnimalService
    require_farm_id = True

