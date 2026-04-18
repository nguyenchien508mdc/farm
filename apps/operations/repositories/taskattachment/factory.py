from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_taskattachment_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.operations.repositories.taskattachment.mongo import MongoTaskattachmentRepository
        return MongoTaskattachmentRepository()
    elif db_type == "sqlite":
        from apps.operations.repositories.taskattachment.sqlite import SqliteTaskattachmentRepository
        return SqliteTaskattachmentRepository()
    else:
        from apps.operations.repositories.taskattachment.postgres import PostgresTaskattachmentRepository
        return PostgresTaskattachmentRepository()