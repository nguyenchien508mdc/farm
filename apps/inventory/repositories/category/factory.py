from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_category_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.inventory.repositories.category.mongo import MongoCategoryRepository
        return MongoCategoryRepository()
    elif db_type == "sqlite":
        from apps.inventory.repositories.category.sqlite import SqliteCategoryRepository
        return SqliteCategoryRepository()
    else:
        from apps.inventory.repositories.category.postgres import PostgresCategoryRepository
        return PostgresCategoryRepository()
