# apps/crop/repositories/crop/sqlite.py

from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteReportRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "analytics_report"
    table_alias = "ar"

    select_fields = ["ar.*"]


