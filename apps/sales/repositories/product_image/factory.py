from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getProductImageRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.product_image.mongo import MongoProductImageRepository
        return MongoProductImageRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.product_image.sqlite import SqliteProductImageRepository
        return SqliteProductImageRepository()
    else:
        from apps.sales.repositories.product_image.postgres import PostgresProductImageRepository
        return PostgresProductImageRepository()
