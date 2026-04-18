
from apps.core.api.base_view_set import BaseViewSet
from apps.inventory.services.supplier_service import SupplierService

class SupplierViewSet(BaseViewSet):
    require_permission_check = True
    service_class = SupplierService
    require_farm_id = True

