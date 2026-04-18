
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteVoucherRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_voucher"
    table_alias = "sv"
    select_fields = ["sv.*"
        # "sv.id AS sv__id",
        # "sv.name AS sv__name",
        # "sv.code AS sv__code",
        # "sv.description AS sv__description",
        # "sv.discount_type AS sv__discount_type",
        # "sv.discount_value AS sv__discount_value",
        # "sv.apply_to AS sv__apply_to",
        # "sv.min_order_value AS sv__min_order_value",
        # "sv.max_discount_amount AS sv__max_discount_amount",
        # "sv.start_date AS sv__start_date",
        # "sv.end_date AS sv__end_date",
        # "sv.max_usage AS sv__max_usage",
        # "sv.current_usage AS sv__current_usage",
        # "sv.is_active AS sv__is_active",
        # "sv.allow_combined AS sv__allow_combined",
        # "sv.for_first_time_buyers AS sv__for_first_time_buyers",
    ]




