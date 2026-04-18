from apps.core.api.base_view_set import BaseViewSet
from ..services.order import OrderService

class OrderViewSet(BaseViewSet):
    require_permission_check = True
    service_class = OrderService