from apps.core.api.base_view_set import BaseViewSet
from ..services.cart import CartService

class CartViewSet(BaseViewSet):
    require_permission_check = True
    service_class = CartService