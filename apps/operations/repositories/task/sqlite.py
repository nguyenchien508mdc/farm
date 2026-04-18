
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteTaskRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "operations_task"
    table_alias = "t"

    select_fields = [
        "t.id AS t__id",
        "t.title AS t__title",
        "t.description AS t__description",
        "t.start_date AS t__start_date",
        "t.due_date AS t__due_date",
        "t.completed_date AS t__completed_date",
        "t.priority AS t__priority",
        "t.status AS t__status",
        "t.area AS t__area",
        "t.related_object_id AS t__related_object_id",
        "t.assigned_to_id AS t__assigned_to_id",
        "t.category_id AS t__category_id",
        "t.related_object_type_id AS t__related_object_type_id",
        "t.assigned_by_id AS t__assigned_by_id",

        "ct.app_label AS ct__app_label",
        "ct.model AS ct__model",

        # Người được giao
        "assignee.id AS assignee__id",
        "assignee.username AS assignee__username",
        "assignee.last_name AS assignee__last_name",
        "assignee.first_name AS assignee__first_name",

        # Người giao
        "assigner.id AS assigner__id",
        "assigner.username AS assigner__username",
        "assigner.last_name AS assigner__last_name",
        "assigner.first_name AS assigner__first_name",

        "ct.id AS ct__id",
        # Loại đối tượng liên quan
        """
        CASE
            WHEN ct.app_label = 'livestock' THEN 'Chăn nuôi'
            WHEN ct.app_label = 'crop' THEN 'Trồng trọt'
            ELSE 'Khác'
        END AS t__related_type
        """
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "assignee",
            "on": "t.assigned_to_id = assignee.id"
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "assigner",
            "on": "t.assigned_by_id = assigner.id"
        },
        {
            "type": "LEFT",
            "table": "django_content_type",
            "alias": "ct",
            "on": "t.related_object_type_id = ct.id"
        }
    ]

    nested_fields = {
        "assigned_to": {
            "table": "assignee",
            "fields": ["id", "username", "last_name", "first_name"],
            "is_list": False
        },
        "assigned_by": {
            "table": "assigner",
            "fields": ["id", "username", "last_name", "first_name"],
            "is_list": False
        },
        "related_object_info": {
            "table": "ct",
            "fields": ["app_label", "model"],
            "is_list": False
        }
    }
