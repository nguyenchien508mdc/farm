from datetime import date
from apps.core.services.base_service import BaseService
from apps.sales.repositories.voucher.factory import getVoucherRepository

class VoucherService(BaseService):
    set_value_defaults = {
    }

    def __init__(self, current_user):
        repository = getVoucherRepository()
        super().__init__(repository, current_user)

    # async def list(self, filters=None, page=1, page_size=10, order_by="id"):
    #     data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
    #     return super().enrich_media_urls(data, fields=["logo", "documents.file"]), total



