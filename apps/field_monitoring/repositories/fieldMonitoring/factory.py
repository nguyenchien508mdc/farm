from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def getFieldMonitoringRepository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.field_monitoring.repositories.fieldMonitoring.mongo import MongoFieldMonitoringdRepository
        return MongoFieldMonitoringdRepository()
    elif db_type == "sqlite":
        from apps.field_monitoring.repositories.fieldMonitoring.sqlite import SqliteFieldMonitoringdRepository
        return SqliteFieldMonitoringdRepository()
    else:
        from apps.field_monitoring.repositories.fieldMonitoring.postgres import PostgresFieldMonitoringdRepository
        return PostgresFieldMonitoringdRepository()