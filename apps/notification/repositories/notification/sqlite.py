
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteNotificationRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "notification_notification"
    table_alias = "nnot"
    select_fields = [
        "nnot.id AS nnot__id",
        "nnot.updated_at AS nnot__updated_at",
        "nnot.title AS nnot__title",
        "nnot.message AS nnot__message",
        "nnot.target_user_role AS nnot__target_user_role",
        "nnot.target_farm_role AS nnot__target_farm_role",
        "nnot.notification_type AS nnot__notification_type",
        "nnot.status AS nnot__status",
        "nnot.sent_at AS nnot__sent_at",
        "nnot.created_at AS nnot__created_at",
        "nnot.priority AS nnot__priority",
        "nnot.is_read AS nnot__is_read",
        "nnot.related_service_name AS nnot__related_service_name",
        "nnot.related_object_id AS nnot__related_object_id",
        "nnot.related_object_name AS nnot__related_object_name",
        "nnot.expiration_date AS nnot__expiration_date",
        "nnot.action_url AS nnot__action_url",
        "nnot.error_message AS nnot__error_message",
        "nnot.created_by_id AS nnot__created_by_id",
        "nnot.user_id AS nnot__user_id",
        "nnot.farm_id AS nnot__farm_id",
        "nnot.updated_by_id AS nnot__updated_by_id",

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
            "on": "nnot.farm_id = ff.id"
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "nnot.user_id = u.id"
        },
    ]

    nested_fields = {
        "user": {
            "table": "user",
            "fields": [
                "id", "username", "first_name", "last_name", "email",
                "phone_number", "profile_picture", "is_active", "role"
            ],
            "is_list": False
        },
        "farm": {
            "table": "ff",
            "fields": [
                "id", "name", "slug", "location", "area", "farm_type",
                "logo", "established_date", "is_active", "created_at", "updated_at"
            ],
            "is_list": False  
        }
    }