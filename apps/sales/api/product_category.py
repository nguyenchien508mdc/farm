from apps.core.api.base_view_set import BaseViewSet
from ..services.product_category import ProductCategoryService

class ProductCategoryViewSet(BaseViewSet):
    require_permission_check = True
    service_class = ProductCategoryService
