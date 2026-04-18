from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getCarePlanRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.operations.repositories.carePlan.mongo import MongoCarePlanRepository
        return MongoCarePlanRepository()
    elif db_type == "sqlite":
        from apps.operations.repositories.carePlan.sqlite import SqliteCarePlanRepository
        return SqliteCarePlanRepository()
    else:
        from apps.operations.repositories.carePlan.postgres import PostgresCarePlanRepository
        return PostgresCarePlanRepository()
