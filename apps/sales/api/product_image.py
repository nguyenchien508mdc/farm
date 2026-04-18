from apps.core.api.base_view_set import BaseViewSet
from ..services.product_image import ProductImageService

class ProductImageViewSet(BaseViewSet):
    require_permission_check = True
    service_class = ProductImageService