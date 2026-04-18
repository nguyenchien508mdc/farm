# apps/core/repositories/user/factory.py

from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getConfigurationRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "postgres").strip().lower()
    if db_type == "mongo":
        from apps.core.repositories.configuration.mongo import MongoConfigurationRepository
        return MongoConfigurationRepository()
    elif db_type == "sqlite":
        from apps.core.repositories.configuration.sqlite import SqliteConfigurationRepository
        return SqliteConfigurationRepository()
    else:
        from apps.core.repositories.configuration.postgres import PostgresConfigurationRepository
        return PostgresConfigurationRepository()
