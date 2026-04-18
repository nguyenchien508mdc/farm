from apps.core.api.base_view_set import BaseViewSet
from ..services.voucher_categories import VoucherCategoriesService

class VoucherCategoriesViewSet(BaseViewSet):
    require_permission_check = True
    service_class = VoucherCategoriesService