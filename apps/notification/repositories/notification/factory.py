from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_notification_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()

    if db_type == "mongo":
        from apps.notification.repositories.notification.mongo import MongoNotificationRepository
        return MongoNotificationRepository()

    elif db_type == "sqlite":
        from apps.notification.repositories.notification.sqlite import SqliteNotificationRepository
        return SqliteNotificationRepository()

    else:
        from apps.notification.repositories.notification.postgres import PostgresNotificationRepository
        return PostgresNotificationRepository()