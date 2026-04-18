
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteApprovalRequestRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "approval_approvalrequest"
    table_alias = "app"

    select_fields = [
        "app.id AS app__id",
        "app.requester_id AS app__requester_id",
        "app.created_at AS app__created_at",
        "app.updated_at AS app__updated_at",
        "app.status AS app__status",
        "app.request_date AS app__request_date",
        "app.approval_date AS app__approval_date",
        "app.notes AS app__notes",
        "app.response_notes AS app__response_notes",
        "app.approver_id AS app__approver_id",
        "app.created_by_id AS app__created_by_id",
        "app.farm_id AS app__farm_id",
        "app.updated_by_id AS app__updated_by_id",
        "app.data AS app__data",

        "ff.id AS ff__id",
        "ff.name AS ff__name",
        "ff.slug AS ff__slug",
        "ff.location AS ff__location",
        "ff.area AS ff__area",
        "ff.farm_type AS ff__farm_type",
        "ff.logo AS ff__logo",
        "ff.established_date AS ff__established_date",
        "ff.is_active AS ff__is_active",
        "ff.created_at AS ff__created_at",
        "ff.updated_at AS ff__updated_at",

        "u.id AS user__id",
        "u.username AS user__username",
        "u.first_name AS user__first_name",
        "u.last_name AS user__last_name",
        "u.email AS user__email",
        "u.phone_number AS user__phone_number",
        "u.profile_picture AS user__profile_picture",
        "u.is_active AS user__is_active",
        "u.role AS user__role",
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "farm_farm",
            "alias": "ff",
            "on": "app.farm_id = ff.id"
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "app.requester_id = u.id"
        }
    ]

    nested_fields = {
        "farm": {
            "table": "ff",
            "fields": [
                "id", "name", "slug", "location", "area", "farm_type",
                "logo", "established_date", "is_active", "created_at", "updated_at"
            ],
            "is_list": False  
        },
        "requester": {
            "table": "user",
            "fields": [
                "id", "username", "first_name", "last_name", "email",
                "phone_number", "profile_picture", "is_active", "role"
            ],
            "is_list": False
        }
    }
