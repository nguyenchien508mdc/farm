
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteVoucherCategoriesRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_voucher_categories"
    table_alias = "svc"
    select_fields = [
        "svc.id AS svc__id",
        "svc.voucher_id AS svc__voucher_id",
        "svc.product_id AS svc__product_id",
    ]



