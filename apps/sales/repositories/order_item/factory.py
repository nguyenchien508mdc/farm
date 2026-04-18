from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getOrderItemRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.order_item.mongo import MongoOrderItemRepository
        return MongoOrderItemRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.order_item.sqlite import SqliteOrderItemRepository
        return SqliteOrderItemRepository()
    else:
        from apps.sales.repositories.order_item.postgres import PostgresOrderItemRepository
        return PostgresOrderItemRepository()
