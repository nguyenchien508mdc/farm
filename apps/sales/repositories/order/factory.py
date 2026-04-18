from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getOrderRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.order.mongo import MongoOrderRepository
        return MongoOrderRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.order.sqlite import SqliteOrderRepository
        return SqliteOrderRepository()
    else:
        from apps.sales.repositories.order.postgres import PostgresOrderRepository
        return PostgresOrderRepository()
