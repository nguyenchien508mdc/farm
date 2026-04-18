import uuid
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac


class SqliteTokenRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "core_token"
    table_alias = "ct"

    select_fields = [
        "ct.id AS ct__id",
        "ct.token AS ct__token",
        "ct.token_type AS ct__token_type",
        "ct.expires_at AS ct__expires_at",
        "ct.user_agent AS ct__user_agent",
        "ct.ip_address AS ct__ip_address",
        "ct.is_used AS ct__is_used",
        "ct.user_id AS ct__user_id",
        "ct.session_id AS ct__session_id",

        # User fields (joined)
        "u.id AS u__id",
        "u.username AS u__username",
        "u.email AS u__email",
        "u.first_name AS u__first_name",
        "u.last_name AS u__last_name",
        "u.phone_number AS u__phone_number",
        "u.is_active AS u__is_active"
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "ct.user_id = u.id"
        }
    ]

    nested_fields = {
        "user": {
            "table": "u",
            "fields": [
                "id", "username", "email", "first_name", "last_name", "phone_number", "is_active"
            ],
            "is_list": False
        }
    }
