from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getCareActivityRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.operations.repositories.careActivity.mongo import MongoCareActivityRepository
        return MongoCareActivityRepository()
    elif db_type == "sqlite":
        from apps.operations.repositories.careActivity.sqlite import SqliteCareActivityRepository
        return SqliteCareActivityRepository()
    else:
        from apps.operations.repositories.careActivity.postgres import PostgresCareActivityRepository
        return PostgresCareActivityRepository()
