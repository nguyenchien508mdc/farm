from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_taskreport_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.operations.repositories.taskreport.mongo import MongoTaskreportRepository
        return MongoTaskreportRepository()
    elif db_type == "sqlite":
        from apps.operations.repositories.taskreport.sqlite import SqliteTaskreportRepository
        return SqliteTaskreportRepository()
    else:
        from apps.operations.repositories.taskreport.postgres import PostgresTaskreportRepository
        return PostgresTaskreportRepository()