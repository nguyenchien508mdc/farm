

from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteCategoryRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "inventory_inventoryitemcategory"
    raw_table_name = "inventory_inventoryitemcategory"
    table_alias = "c"
    
    # Cột select cụ thể, lấy các trường model
    select_fields = [
        "c.id AS c__id",
        "c.name AS c__name",
        "c.parent_id AS c__parent_id",
        "c.description AS c__description",
        "c.farm_id AS c__farm_id",
        "c.created_at AS c__created_at",
        "c.updated_at AS c__updated_at",

        "p.id AS p__id",
        "p.name AS p__name",
        "p.parent_id AS p__parent_id",
        "p.description AS p__description",
        "p.farm_id AS p__farm_id",
        "p.created_at AS p__created_at",
        "p.updated_at AS p__updated_at",
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "inventory_inventoryitemcategory",
            "alias": "p",
            "on": "c.parent_id = p.id"
        }
    ]

    nested_fields = {
        "parent": {
            "table": "p",
            "fields": [
                "id", "name", "parent_id", "description", "farm_id", "created_at", "updated_at"
            ],
            "is_list": False,
        }
    }
