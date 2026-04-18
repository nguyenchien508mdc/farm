from apps.core.api.base_view_set import BaseViewSet
from ..services.cart_item import CartItemService

class CartItemViewSet(BaseViewSet):
    require_permission_check = True
    service_class = CartItemService