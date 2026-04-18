# apps/crop/repositories/crop/sqlite.py

from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteCropTypeRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "crop_croptype"
    table_alias = "ct"
    select_fields =["ct.*"]
