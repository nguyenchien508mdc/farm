
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteProductCategoryRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "sales_productcategory"
    table_alias = "spc"
    select_fields = [
        "spc.id AS spc__id",
        "spc.name AS spc__name",
        "spc.parent_id AS spc__parent_id",
        "spc.is_featured AS spc__is_featured",
        "spc.image AS spc__image",
        "spc.description AS spc__description",

        "spcp.id AS spcp__id",
        "spcp.name AS spcp__name",
        ]
    joins = [ 
        {
            "type": "LEFT",
            "table": "sales_productcategory",
            "alias": "spcp",
            "on": "spc.parent_id = spcp.id"
        },]
    nested_fields = {
        "parent": {
            "table": "spcp",
            "fields": ["id", "name"],
            "is_list": False
        },
    }

        



