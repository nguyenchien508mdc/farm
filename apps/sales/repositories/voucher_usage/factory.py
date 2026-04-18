from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getVoucherUsageRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.voucher_usage.mongo import MongoVoucherUsageRepository
        return MongoVoucherUsageRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.voucher_usage.sqlite import SqliteVoucherUsageRepository
        return SqliteVoucherUsageRepository()
    else:
        from apps.sales.repositories.voucher_usage.postgres import PostgresVoucherUsageRepository
        return PostgresVoucherUsageRepository()
