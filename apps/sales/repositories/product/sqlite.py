
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteProductRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_product"
    table_alias = "sp"
    select_fields = [
        "sp.id AS sp__id",
        "sp.name AS sp__name",
        "sp.category_id AS sp__category_id",
        "sp.product_type AS sp__product_type",
        "sp.image AS sp__image",
        "sp.description AS sp__description",
        "sp.price AS sp__price",
        "sp.unit AS sp__unit",
        "sp.stock AS sp__stock",
        "sp.is_available AS sp__is_available",
        "sp.is_organic AS sp__is_organic",
        "sp.production_date AS sp__production_date",
        "sp.expiry_date AS sp__expiry_date",
        "sp.sku AS sp__sku",
        "sp.slug AS sp__slug",

        "spc.id AS spc__id",
        "spc.name AS spc__name",
        ]
    joins = [ 
        {
            "type": "LEFT",
            "table": "sales_productcategory",
            "alias": "spc",
            "on": "sp.category_id = spc.id"
        },]
    nested_fields = {
        "category": {
            "table": "spc",
            "fields": ["id", "name"],
            "is_list": False
        },
    }



