from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getCartItemRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.cart_item.mongo import MongoCartItemRepository
        return MongoCartItemRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.cart_item.sqlite import SqliteCartItemRepository
        return SqliteCartItemRepository()
    else:
        from apps.sales.repositories.cart_item.postgres import PostgresCartItemRepository
        return PostgresCartItemRepository()
