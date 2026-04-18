
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac


class SqliteItemRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "inventory_inventoryitem"
    table_alias = "i"
    select_fields = [
        "i.id AS i__id",
        "i.name AS i__name",
        "i.item_type AS i__item_type",
        "i.category_id AS i__category_id",
        "i.supplier_id AS i__supplier_id",
        "i.unit AS i__unit",
        "i.current_stock AS i__current_stock",
        "i.min_stock_level AS i__min_stock_level",
        "i.description AS i__description",
        "i.storage_conditions AS i__storage_conditions",
        "i.farm_id AS i__farm_id",

        "c.id AS c__id",
        "c.name AS c__name",
        "c.farm_id AS c__farm_id",

        "s.id AS s__id",
        "s.name AS s__name",
        "s.farm_id AS s__farm_id",
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "inventory_inventoryitemcategory",
            "alias": "c",
            "on": "i.category_id = c.id"
        },
        {
            "type": "LEFT",
            "table": "inventory_supplier",
            "alias": "s",
            "on": "i.supplier_id = s.id"
        }
    ]

    nested_fields = {
        "category": {
            "table": "c",
            "fields": ["id", "name", "farm_id"],
            "is_list": False
        },
        "supplier": {
            "table": "s",
            "fields": ["id", "name", "farm_id"],
            "is_list": False
        }
    }

