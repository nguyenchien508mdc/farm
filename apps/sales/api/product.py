from apps.core.api.base_view_set import BaseViewSet
from ..services.product import ProductService

class ProductViewSet(BaseViewSet):
    require_permission_check = True
    service_class = ProductService