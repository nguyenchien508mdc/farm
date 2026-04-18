from apps.core.api.base_view_set import BaseViewSet
from ..services.product_review import ProductReviewService

class ProductReviewViewSet(BaseViewSet):
    require_permission_check = True
    service_class = ProductReviewService