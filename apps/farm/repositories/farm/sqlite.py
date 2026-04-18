
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteFarmRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "farm_farm"
    raw_table_name = "farm_farm"
    table_alias = "ff"
    select_fields = [
        "ff.id AS ff__id",
        "ff.name AS ff__name",
        "ff.slug AS ff__slug",
        "ff.location AS ff__location",
        "ff.area AS ff__area",
        "ff.farm_type AS ff__farm_type",
        "ff.logo AS ff__logo",
        "ff.description AS ff__description",
        "ff.established_date AS ff__established_date",
        "ff.is_active AS ff__is_active",
        "ff.created_at AS ff__created_at",
        "ff.updated_at AS ff__updated_at",

        "fm.id AS fm__id",
        "fm.user_id AS fm__user_id",
        "fm.farm_id AS fm__farm_id",
        "fm.role AS fm__role",
        "fm.joined_date AS fm__joined_date",
        "fm.is_active AS fm__is_active",
        "fm.can_approve AS fm__can_approve",

        "fd.id AS fd__id",
        "fd.document_type AS fd__document_type",
        "fd.file AS fd__file",
        "fd.title AS fd__title",
        "fd.description AS fd__description",
        "fd.expiry_date AS fd__expiry_date",
    ]
    joins = [
        {
            "type": "LEFT",
            "table": "farm_farmmembership",
            "alias": "fm",
            "on": "ff.id = fm.farm_id"
        },
        {
            "type": "LEFT",
            "table": "farm_farmdocument",
            "alias": "fd",
            "on": "ff.id = fd.farm_id"
        }
    ]
    nested_fields = {
        "members": {
            "table": "fm",
            "fields": [
                "id", "user_id", "farm_id", "role",
                "joined_date", "is_active", "can_approve"
            ],
            "is_list": True,
        },
        "documents": {  
            "table": "fd",
            "fields": [
                "id", "document_type", "file",
                "title", "description", "expiry_date"
            ],
            "is_list": True,
        }
    }

    async def list(self, filters = None, page = 1, page_size = 10, order_by = "ff.id"):
        return await super().list(filters, page, page_size, order_by, group_by= "ff.id")
  


    