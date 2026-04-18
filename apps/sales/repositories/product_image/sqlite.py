
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteProductImageRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_productimage"
    table_alias = "spi"
    select_fields = [
        "spi.id AS spi__id",
        "spi.product_id AS spi__product_id",
        "spi.image AS spi__image",
        "spi.alt_text AS spi__alt_text",
        "spi.is_default AS spi__is_default",
        "spi.display_order AS spi__display_order",

        "sp.id AS sp__id",
        "sp.name AS sp__name",
        ]
    joins = [
        {
            "type": "LEFT",
            "table": "sales_product",
            "alias": "sp",
            "on": "spi.product_id = sp.id" 
        }
    ]

    nested_fields = {
        "product": {
            "table": "sp",
            "fields": ["id", "name"],
            "is_list": False
        },
    }




