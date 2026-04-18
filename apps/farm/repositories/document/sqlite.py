# apps/farm/repositories/document/sqlite.py

from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteDocumentRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "farm_farmdocument"
    raw_table_name = "farm_farmdocument"
    table_alias = "fd"
    select_fields = ["fd.*"]

