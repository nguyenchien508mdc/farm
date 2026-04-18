from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_harvest_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.harvest.repositories.harvest.mongo import MongoHarvestRepository
        return MongoHarvestRepository()
    elif db_type == "sqlite":
        from apps.harvest.repositories.harvest.sqlite import SqliteHarvestRepository
        return SqliteHarvestRepository()
    else:
        from apps.harvest.repositories.harvest.postgres import PostgresHarvestRepository
        return PostgresHarvestRepository()
