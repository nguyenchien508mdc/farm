from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getVoucherRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.voucher.mongo import MongoVoucherRepository
        return MongoVoucherRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.voucher.sqlite import SqliteVoucherRepository
        return SqliteVoucherRepository()
    else:
        from apps.sales.repositories.voucher.postgres import PostgresVoucherRepository
        return PostgresVoucherRepository()
