
from ..services.animaltype_service import AnimalTypeService
from apps.core.api.base_view_set import BaseViewSet

class AnimalTypeViewSet(BaseViewSet):
    require_permission_check = True
    service_class = AnimalTypeService
    require_farm_id = True



    