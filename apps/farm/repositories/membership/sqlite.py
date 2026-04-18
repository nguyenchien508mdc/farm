
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteFarmMembershipRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "farm_farmmembership"
    raw_table_name = "farm_farmmembership"
    table_alias = "fm"
    select_fields = [
        "fm.id AS fm__id",
        "fm.user_id AS fm__user_id",
        "fm.farm_id AS fm__farm_id",
        "fm.role AS fm__role",
        "fm.joined_date AS fm__joined_date",
        "fm.is_active AS fm__is_active",
        "fm.can_approve AS fm__can_approve",
        "fm.created_at AS fm__created_at",
        "fm.updated_at AS fm__updated_at",

        # User fields
        "u.id AS user__id",
        "u.username AS user__username",
        "u.first_name AS user__first_name",
        "u.last_name AS user__last_name",
        "u.email AS user__email",
        "u.phone_number AS user__phone_number",
        "u.profile_picture AS user__profile_picture",
        "u.is_active AS user__is_active",
        "u.is_online AS user__is_online",
        "u.role AS user__role",

        # Farm fields
        "f.id AS farm__id",
        "f.name AS farm__name",
        "f.slug AS farm__slug",
        "f.location AS farm__location",
        "f.logo AS farm__logo",
        "f.is_active AS farm__is_active"
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "fm.user_id = u.id"
        },
        {
            "type": "LEFT",
            "table": "farm_farm",
            "alias": "f",
            "on": "fm.farm_id = f.id"
        }
    ]

    nested_fields = {
        "user": {
            "table": "user",
            "fields": [
                "id", "username", "first_name", "last_name", "email",
                "phone_number", "profile_picture", "is_active", "role", "is_online"
            ],
            "is_list": False
        },
        "farm": {
            "table": "farm",
            "fields": ["id", "name", "slug", "location", "logo", "is_active"],
            "is_list": False
        }
    }
    
