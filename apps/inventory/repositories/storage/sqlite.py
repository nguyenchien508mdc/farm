
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteStorageRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "inventory_storage"
    table_alias = "st"
    select_fields = [
        "st.id AS st__id",
        "st.name AS st__name",
        "st.farm_id AS st__farm_id",

        "f.id AS f__id",
        "f.name AS f__name",
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "farm_farm",
            "alias": "f",
            "on": "st.farm_id = f.id"
        },
    ]

    nested_fields = {
        "farm": {
            "table": "f",
            "fields": ["id", "name"],
            "is_list": False
        }
    }

