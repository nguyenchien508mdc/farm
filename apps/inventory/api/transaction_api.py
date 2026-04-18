
from apps.core.api.base_view_set import BaseViewSet
from apps.inventory.services.transaction_service import TransactionService


class TransactionViewSet(BaseViewSet):
    require_permission_check = True
    service_class = TransactionService
    require_farm_id = True

