from apps.core.api.base_view_set import BaseViewSet
from apps.harvest.services.harvest_service import HarvestService

class HarvestViewSet(BaseViewSet):
    require_permission_check = True
    service_class = HarvestService
    require_farm_id = True