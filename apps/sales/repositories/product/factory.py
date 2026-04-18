from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getProductRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.product.mongo import MongoProductRepository
        return MongoProductRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.product.sqlite import SqliteProductRepository
        return SqliteProductRepository()
    else:
        from apps.sales.repositories.product.postgres import PostgresProductRepository
        return PostgresProductRepository()
