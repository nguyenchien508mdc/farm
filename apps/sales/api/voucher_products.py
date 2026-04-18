from apps.core.api.base_view_set import BaseViewSet
from ..services.voucher_products import VoucherProductsService

class VoucherProductsViewSet(BaseViewSet):
    require_permission_check = True
    service_class = VoucherProductsService