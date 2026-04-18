from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getCartRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.cart.mongo import MongoCartRepository
        return MongoCartRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.cart.sqlite import SqliteCartRepository
        return SqliteCartRepository()
    else:
        from apps.sales.repositories.cart.postgres import PostgresCartRepository
        return PostgresCartRepository()
