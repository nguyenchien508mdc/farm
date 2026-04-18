from django.conf import settings
from apps.livestock.repositories.animal.base import AbstractAnimalRepository

def get_animal_repository() -> AbstractAnimalRepository:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.livestock.repositories.animal.mongo import MongoAnimalRepository
        return MongoAnimalRepository()
    elif db_type == "sqlite":
        from apps.livestock.repositories.animal.sqlite import SqliteAnimalRepository
        return SqliteAnimalRepository()
    else:
        from apps.livestock.repositories.animal.postgres import PostgresAnimalRepository
        return PostgresAnimalRepository()
