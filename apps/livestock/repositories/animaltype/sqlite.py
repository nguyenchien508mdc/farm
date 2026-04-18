
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteAnimalTypeRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "livestock_animaltype"
    table_alias = "t"
    select_fields = ["t.*"]


        
