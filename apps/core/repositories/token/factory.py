# apps/core/repositories/user/factory.py

from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getTokenRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "postgres").strip().lower()
    if db_type == "mongo":
        from apps.core.repositories.token.mongo import MongoTokenRepository
        return MongoTokenRepository()
    elif db_type == "sqlite":
        from apps.core.repositories.token.sqlite import SqliteTokenRepository
        return SqliteTokenRepository()
    else:
        from apps.core.repositories.token.postgres import PostgresTokenRepository
        return PostgresTokenRepository()
