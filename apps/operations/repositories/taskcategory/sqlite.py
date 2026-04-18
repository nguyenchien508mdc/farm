from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteTaskcategoryRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "operations_taskcategory"
    table_alias = "otc"
    select_fields = ["otc.*"]
