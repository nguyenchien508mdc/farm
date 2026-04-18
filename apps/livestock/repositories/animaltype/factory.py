from django.conf import settings
from apps.livestock.repositories.animaltype.base import AbstractAnimalTypeRepository

def get_animal_type_repository() -> AbstractAnimalTypeRepository:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.livestock.repositories.animaltype.mongo import MongoAnimalTypeRepository
        return MongoAnimalTypeRepository()
    elif db_type == "sqlite":
        from apps.livestock.repositories.animaltype.sqlite import SqliteAnimalTypeRepository
        return SqliteAnimalTypeRepository()
    else:
        from apps.livestock.repositories.animaltype.postgres import PostgresAnimalTypeRepository
        return PostgresAnimalTypeRepository()