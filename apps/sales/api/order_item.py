from apps.core.api.base_view_set import BaseViewSet
from ..services.order_item import OrderItemService

class OrderItemViewSet(BaseViewSet):
    require_permission_check = True
    service_class = OrderItemService