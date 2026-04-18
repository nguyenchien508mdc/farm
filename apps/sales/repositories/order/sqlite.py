
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteOrderRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_order"
    table_alias = "so"
    select_fields = [
        "so.id AS so__id",
        "so.customer_id AS so__customer_id",
        "so.status AS so__status",
        "so.payment_method AS so__payment_method",
        "so.payment_status AS so__payment_status",
        "so.shipping_address AS so__shipping_address",
        "so.contact_phone AS so__contact_phone",
        "so.subtotal AS so__subtotal",
        "so.discount_amount AS so__discount_amount",
        "so.shipping_fee AS so__shipping_fee",
        "so.total AS so__total",
        "so.tracking_number AS so__tracking_number",
        "so.note AS so__note",
        "so.created_at AS so__created_at",
        "so.updated_at AS so__updated_at",
        "so.created_by_id AS so__created_by_id",
        "so.updated_by_id AS so__updated_by_id",

        "u.id AS u__id",
        "u.username AS u__username",
        "u.last_name AS u__last_name",
        "u.first_name AS u__first_name",
        ]
    joins = [
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "so.customer_id = u.id" 
        },
    ]

    nested_fields = {
        "customer": {
            "table": "u",
            "fields": ["id", "username", "last_name", "first_name"],
            "is_list": False
        },
    }
