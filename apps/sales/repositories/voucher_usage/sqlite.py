
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteVoucherUsageRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_voucherusage"
    table_alias = "svu"
    select_fields = [
        "svu.id AS svu__id",
        "svu.user_id AS svu__user_id",
        "svu.voucher_id AS svu__voucher_id",
        "svu.discount_amount AS svu__discount_amount",
        "svu.applied_at AS svu__applied_at",

        "u.id AS u__id",
        "u.username AS u__username",
        "u.last_name AS u__last_name",
        "u.first_name AS u__first_name",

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
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "sales_voucher",
            "alias": "sv",
            "on": "svu.voucher_id = sv.id" 
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "svu.user_id = u.id" 
        },
    ]

    nested_fields = {
        "voucher": {
            "table": "sp",
            "fields": ["id", "name", "code", "description", 
                       "discount_type", "discount_value", "apply_to", 
                       "min_order_value", "max_discount_amount", "start_date", 
                       "end_date", "max_usage", "current_usage", "is_active", 
                       "allow_combined", "for_first_time_buyers"],
            "is_list": False
        },
        "user": {
            "table": "sp",
            "fields": ["id", "username", "last_name", "first_name"],
            "is_list": False
        },
    }



