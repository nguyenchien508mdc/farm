from apps.core.api.base_view_set import BaseViewSet
from ..services.carePlanService import CarePlanService


class CarePlanViewSet(BaseViewSet):
    require_permission_check = True
    service_class = CarePlanService
    require_farm_id = True