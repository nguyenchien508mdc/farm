from apps.core.services.base_service import BaseService
from apps.sales.repositories.product_category.factory import getProductCategoryRepository

class ProductCategoryService(BaseService):

    slug_fields = ["name"]
    file_fields = ["image"]
    boolean_fields = ["is_featured"]
    
    upload_fields = ["image"]
    upload_folder = "product_categories"
    def __init__(self, current_user):
        repository = getProductCategoryRepository()
        super().__init__(repository, current_user)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["image"]), total



