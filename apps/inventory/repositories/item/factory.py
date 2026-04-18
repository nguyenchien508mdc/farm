from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_item_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.inventory.repositories.item.mongo import MongoItemRepository
        return MongoItemRepository()
    elif db_type == "sqlite":
        from apps.inventory.repositories.item.sqlite import SqliteItemRepository
        return SqliteItemRepository()
    else:
        from apps.inventory.repositories.item.postgres import PostgresItemRepository
        return PostgresItemRepository()
