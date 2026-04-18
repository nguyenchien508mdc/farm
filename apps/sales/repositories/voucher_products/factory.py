from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getVoucherProductsRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.voucher_products.mongo import MongoVoucherProductsRepository
        return MongoVoucherProductsRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.voucher_products.sqlite import SqliteVoucherProductsRepository
        return SqliteVoucherProductsRepository()
    else:
        from apps.sales.repositories.voucher_products.postgres import PostgresVoucherProductsRepository
        return PostgresVoucherProductsRepository()
