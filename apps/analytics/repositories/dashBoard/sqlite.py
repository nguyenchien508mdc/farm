# apps/crop/repositories/crop/sqlite.py

from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteDashboardRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "analytics_dashboard"
    table_alias = "ad"
    select_fields =["ad.*"]
