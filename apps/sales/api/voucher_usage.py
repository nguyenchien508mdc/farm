from apps.core.api.base_view_set import BaseViewSet
from ..services.voucher_usage import VoucherUsageService

class VoucherUsageViewSet(BaseViewSet):
    require_permission_check = True
    service_class = VoucherUsageService