
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteProductReviewRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_productreview"
    table_alias = "spr"
    select_fields = [
        "spr.id AS spr__id",
        "spr.product_id AS spr__product_id",
        "spr.user_id AS spr__user_id",
        "spr.rating AS spr__rating",
        "spr.comment AS spr__comment",
        "spr.is_approved AS spr__is_approved",

        "sp.id AS sp__id",
        "sp.name AS sp__name",

        "u.id AS u__id",
        "u.username AS u__username",
        "u.last_name AS u__last_name",
        "u.first_name AS u__first_name",
        ]
    joins = [
        {
            "type": "LEFT",
            "table": "sales_product",
            "alias": "sp",
            "on": "spr.product_id = sp.id" 
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "spr.user_id = u.id" 
        },
    ]

    nested_fields = {
        "product": {
            "table": "sp",
            "fields": ["id", "name"],
            "is_list": False
        },
        "user": {
            "table": "u",
            "fields": ["id", "username", "last_name", "first_name"],
            "is_list": False
        },
    }



