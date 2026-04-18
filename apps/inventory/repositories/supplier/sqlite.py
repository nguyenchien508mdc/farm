
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac


class SqliteSupplierRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "inventory_supplier"
    table_alias = "s"
    select_fields = ["s.*"]
