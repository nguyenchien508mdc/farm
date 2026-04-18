from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getProductCategoryRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.sales.repositories.product_category.mongo import MongoProductCategoryRepository
        return MongoProductCategoryRepository()
    elif db_type == "sqlite":
        from apps.sales.repositories.product_category.sqlite import SqliteProductCategoryRepository
        return SqliteProductCategoryRepository()
    else:
        from apps.sales.repositories.product_category.postgres import PostgresProductCategoryRepository
        return PostgresProductCategoryRepository()
