
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteOrderItemRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_orderitem"
    table_alias = "soi"
    select_fields = [
        "soi.id AS soi__id",
        "soi.product_id AS soi__product_id",
        "soi.order_id AS soi__order_id",
        "soi.quantity AS soi__quantity",
        "soi.price AS soi__price",
        "soi.discount_amount AS soi__discount_amount",

        "sp.id AS sp__id",
        "sp.name AS sp__name",
        "sp.price AS sp__price",

        "o.id AS o__id",
        ]
    joins = [
        {
            "type": "LEFT",
            "table": "sales_product",
            "alias": "sp",
            "on": "soi.product_id = sp.id" 
        },
        {
            "type": "LEFT",
            "table": "sales_order",
            "alias": "o",
            "on": "soi.order_id = o.id" 
        },
    ]

    nested_fields = {
        "product": {
            "table": "sp",
            "fields": ["id", "name", "price"],
            "is_list": False
        },
        "order": {
            "table": "o",
            "fields": ["id"],
            "is_list": False
        },
    }


