# apps/crop/repositories/crop/sqlite.py
from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteScheduledReportRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "analytics_scheduledreport"
    table_alias = "asr"

    select_fields = ["asr.*"]


