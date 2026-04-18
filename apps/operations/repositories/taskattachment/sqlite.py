from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteTaskattachmentRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "operations_taskattachment"
    table_alias = "ota"
    select_fields = [
        "ota.id AS ota__id",
        "ota.farm_id AS ota__farm_id",
        "ota.task_id AS ota__task_id",
        "ota.task_report_id AS ota__task_report_id",
        "ota.file AS ota__file",
        "ota.description AS ota__description",
        "ota.uploaded_by_id AS ota__uploaded_by_id",

        "ot.id AS ot__id",
        "ot.status AS ot__status",
        "ot.title AS ot__title",

        "otr.id AS otr__id",
        "otr.farm_id AS otr__farm_id",
        "otr.task_id AS otr__task_id",
        "otr.reporter_id AS otr__reporter_id",
        "otr.report_date AS otr__report_date",
        "otr.content AS otr__content",
        "otr.progress AS otr__progress",

        "u.id AS u__id",
        "u.username AS u__username",
        "u.last_name AS u__last_name",
        "u.first_name AS u__first_name",
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "operations_task",
            "alias": "ot",
            "on": "ot.id = ota.task_id"
        },
        {
            "type": "LEFT",
            "table": "operations_taskreport",
            "alias": "otr",
            "on": "otr.id = ota.task_report_id"
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "u",
            "on": "u.id = ota.uploaded_by_id"
        },
    ]

    nested_fields = {
        "task":{
            "table": "ot",
            "fields": ["id", "status", "title"],
            "is_list": False
        },
        "task_report":{
            "table": "otr",
            "fields": ["id", "farm_id", "task_id", "reporter_id", "report_date"
                       ,"content", "progress"
                       ],
            "is_list": False
        },
        "uploaded_by":{
            "table": "u",
            "fields": ["id", "username", "last_name", "first_name"],
            "is_list": False
        },
    }
