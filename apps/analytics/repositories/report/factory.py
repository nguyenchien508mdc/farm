from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getReportRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.analytics.repositories.report.mongo import MongoReportRepository
        return MongoReportRepository()
    elif db_type == "sqlite":
        from apps.analytics.repositories.report.sqlite import SqliteReportRepository
        return SqliteReportRepository()
    else:
        from apps.analytics.repositories.report.postgres import PostgresReportRepository
        return PostgresReportRepository()
