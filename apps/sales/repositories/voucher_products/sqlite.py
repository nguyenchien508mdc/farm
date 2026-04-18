
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteVoucherProductsRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_voucher_products"
    table_alias = "svp"
    select_fields = [
        "svp.id AS svp__id",
        "svp.voucher_id AS svp__voucher_id",
        "svp.product_id AS svp__product_id",
    ]



