from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteTransactionRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "inventory_inventorytransaction"
    table_alias = "t"
    select_fields = [
        # InventoryTransaction (t)
        "t.id AS t__id",
        "t.item_id AS t__item_id",
        "t.transaction_type AS t__transaction_type",
        "t.quantity AS t__quantity",
        "t.date AS t__date",
        "t.reference_number AS t__reference_number",
        "t.notes AS t__notes",
        "t.related_object_type_id AS t__related_object_type_id",
        "t.related_object_id AS t__related_object_id",
        "t.farm_id AS t__farm_id",
        "t.storage_location_id AS t__storage_location_id",
        "t.created_at AS t__created_at",
        "t.created_by_id AS t__created_by_id",
        "t.updated_at AS t__updated_at",
        "t.updated_by_id AS t__updated_by_id",

        # InventoryItem (i)
        "i.id AS i__id",
        "i.farm_id AS i__farm_id",
        "i.name AS i__name",
        "i.item_type AS i__item_type",
        "i.category_id AS i__category_id",
        "i.supplier_id AS i__supplier_id",
        "i.unit AS i__unit",
        "i.current_stock AS i__current_stock",
        "i.min_stock_level AS i__min_stock_level",
        "i.description AS i__description",
        "i.storage_conditions AS i__storage_conditions",
        "i.created_at AS i__created_at",
        "i.created_by_id AS i__created_by_id",
        "i.updated_at AS i__updated_at",
        "i.updated_by_id AS i__updated_by_id",

        # Storage (s)
        "s.id AS s__id",
        "s.name AS s__name",
        "s.farm_id AS s__farm_id"
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "inventory_inventoryitem",
            "alias": "i",
            "on": "t.item_id = i.id"
        },
        {
            "type": "LEFT",
            "table": "inventory_storage",
            "alias": "s",
            "on": "t.storage_location_id = s.id"
        }
    ]

    nested_fields = {
        "item": {
            "table": "i",
            "fields": [
                "id", "farm_id", "name", "item_type", "category_id", "supplier_id",
                "unit", "current_stock", "min_stock_level", "description", "storage_conditions",
                "created_at", "created_by_id", "updated_at", "updated_by_id"
            ],
            "is_list": False
        },
        "storage_location": {
            "table": "s",
            "fields": ["id", "name", "farm_id"],
            "is_list": False
        }
    }
