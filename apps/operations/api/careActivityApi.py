from apps.core.api.base_view_set import BaseViewSet
from ..services.careActivityService import CareActivityService


class CareActivityViewSet(BaseViewSet):
    require_permission_check = True
    service_class = CareActivityService
    require_farm_id = True