from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getScheduledReportRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.analytics.repositories.scheduledReport.mongo import MongoScheduledReportRepository
        return MongoScheduledReportRepository()
    elif db_type == "sqlite":
        from apps.analytics.repositories.scheduledReport.sqlite import SqliteScheduledReportRepository
        return SqliteScheduledReportRepository()
    else:
        from apps.analytics.repositories.scheduledReport.postgres import PostgresScheduledReportRepository
        return PostgresScheduledReportRepository()
