
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteCartRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_cart"
    table_alias = "sc"
    select_fields = [
        "sc.id AS sc__id",
        "sc.session_key AS sc__session_key",
        "sc.user_id AS sc__user_id",
        "sc.voucher_id AS sc__voucher_id",
        "sc.discount_amount AS sc__discount_amount",
        "sc.note AS sc__note",

        "sv.id AS sv__id",
        "sv.name AS sv__name",
        "sv.code AS sv__code",
        "sv.description AS sv__description",
        "sv.discount_type AS sv__discount_type",
        "sv.discount_value AS sv__discount_value",
        "sv.apply_to AS sv__apply_to",
        "sv.min_order_value AS sv__min_order_value",
        "sv.max_discount_amount AS sv__max_discount_amount",
        "sv.start_date AS sv__start_date",
        "sv.end_date AS sv__end_date",
        "sv.max_usage AS sv__max_usage",
        "sv.current_usage AS sv__current_usage",
        "sv.is_active AS sv__is_active",
        "sv.allow_combined AS sv__allow_combined",
        "sv.for_first_time_buyers AS sv__for_first_time_buyers",

        "u.id AS u__id",
        "u.username AS u__username",
        "u.last_name AS u__last_name",
        "u.first_name AS u__first_name",
        ]
    joins = [
        {
            "type": "LEFT",
            "table": "sales_voucher",
            "alias": "sv",
            "on": "sc.voucher_id = sv.id" 
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "sc.user_id = u.id" 
        },
    ]

    nested_fields = {
        "voucher": {
            "table": "sv",
            "fields": ["id", "name", "code", "description", 
                       "discount_type", "discount_value", "apply_to", 
                       "min_order_value", "max_discount_amount", "start_date", 
                       "end_date", "max_usage", "current_usage", "is_active", 
                       "allow_combined", "for_first_time_buyers"],
            "is_list": False
        },
        "user": {
            "table": "u",
            "fields": ["id", "username", "last_name", "first_name"],
            "is_list": False
        },
    }


