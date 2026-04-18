from apps.core.services.base_service import BaseService
from apps.sales.repositories.product_review.factory import getProductReviewRepository

class ProductReviewService(BaseService):
    integer_fields = ["rating"]
    integer_constraints = {"rating": (1,5)}
    boolean_fields = ["is_approved"]
    set_value_defaults = {"is_approved": True}

    def __init__(self, current_user):
        repository = getProductReviewRepository()
        super().__init__(repository, current_user)

    # async def list(self, filters=None, page=1, page_size=10, order_by="id"):
    #     data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
    #     return super().enrich_media_urls(data, fields=["logo", "documents.file"]), total



