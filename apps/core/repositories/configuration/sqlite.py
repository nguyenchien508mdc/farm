from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteConfigurationRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "core_configuration"
    table_alias = "ccg"
    select_fields = ["ccg.*"]

