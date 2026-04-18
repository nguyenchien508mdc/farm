from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_task_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.operations.repositories.task.mongo import MongoTaskRepository
        return MongoTaskRepository()
    elif db_type == "sqlite":
        from apps.operations.repositories.task.sqlite import SqliteTaskRepository
        return SqliteTaskRepository()
    else:
        from apps.operations.repositories.task.postgres import PostgresTaskRepository
        return PostgresTaskRepository()
