# apps/crop/repositories/crop/sqlite.py
from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository
class SqliteScheduledReportRecipientsRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "analytics_scheduledreport_recipients"
    table_alias = "asrr"

    select_fields = ["asrr.*"]
