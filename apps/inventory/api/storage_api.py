
from apps.core.api.base_view_set import BaseViewSet
from apps.inventory.services.storage_service import StorageService

class StorageViewSet(BaseViewSet):
    require_permission_check = True
    service_class = StorageService
    require_farm_id = True

