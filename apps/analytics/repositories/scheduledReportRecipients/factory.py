from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getScheduledReportRecipientsRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.analytics.repositories.scheduledReportRecipients.mongo import MongoScheduledReportRecipientsRepository
        return MongoScheduledReportRecipientsRepository()
    elif db_type == "sqlite":
        from apps.analytics.repositories.scheduledReportRecipients.sqlite import SqliteScheduledReportRecipientsRepository
        return SqliteScheduledReportRecipientsRepository()
    else:
        from apps.analytics.repositories.scheduledReportRecipients.postgres import PostgresScheduledReportRecipientsRepository
        return PostgresScheduledReportRecipientsRepository()
