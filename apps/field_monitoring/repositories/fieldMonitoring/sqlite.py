from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteFieldMonitoringdRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "field_monitoring_fieldmonitoring"
    table_alias = "fm"
    select_fields = ["fm.*"]
