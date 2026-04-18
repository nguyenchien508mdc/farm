from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac


def get_breed_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.livestock.repositories.breed.mongo import MongoBreedRepository
        return MongoBreedRepository()
    elif db_type == "sqlite":
        from apps.livestock.repositories.breed.sqlite import SqliteBreedRepository
        return SqliteBreedRepository()
    else:
        from apps.livestock.repositories.breed.postgres import PostgresBreedRepository
        return PostgresBreedRepository()