from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getVoucherCategoriesRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.voucher_categories.mongo import MongoVoucherCategoriesRepository
        return MongoVoucherCategoriesRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.voucher_categories.sqlite import SqliteVoucherCategoriesRepository
        return SqliteVoucherCategoriesRepository()
    else:
        from apps.sales.repositories.voucher_categories.postgres import PostgresVoucherCategoriesRepository
        return PostgresVoucherCategoriesRepository()
