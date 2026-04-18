from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getDashboardRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.analytics.repositories.dashBoard.mongo import MongoDashboardRepository
        return MongoDashboardRepository()
    elif db_type == "sqlite":
        from apps.analytics.repositories.dashBoard.sqlite import SqliteDashboardRepository
        return SqliteDashboardRepository()
    else:
        from apps.analytics.repositories.dashBoard.postgres import PostgresDashboardRepository
        return PostgresDashboardRepository()