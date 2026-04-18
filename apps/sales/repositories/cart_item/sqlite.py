
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteCartItemRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_cartitem"
    table_alias = "sci"
    select_fields = [
        "sci.id AS sci__id",
        "sci.product_id AS sci__product_id",
        "sci.user_id AS sci__user_id",
        "sci.rating AS sci__rating",
        "sci.comment AS sci__comment",
        "sci.is_approved AS sci__is_approved",

        "sp.id AS sp__id",
        "sp.name AS sp__name",

        "sc.id AS sc__id",
        "sc.user_id AS sc__user_id",
        "sc.session_key AS sc__session_key",
        "sc.voucher_id AS sc__voucher_id",
        "sc.discount_amount AS sc__discount_amount",
        "sc.note AS sc__note",
        ]
    joins = [
        {
            "type": "LEFT",
            "table": "sales_product",
            "alias": "sp",
            "on": "sci.product_id = sp.id" 
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "sci.user_id = u.id" 
        },
    ]

    nested_fields = {
        "product": {
            "table": "sp",
            "fields": ["id", "name"],
            "is_list": False
        },
        "cart": {
            "table": "sc",
            "fields": ["id", "user_id", "session_key", "voucher_id", "discount_amount"
                       ,"note"],
            "is_list": False
        },
    }



