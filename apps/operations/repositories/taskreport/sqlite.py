from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteTaskreportRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "operations_taskreport"
    table_alias = "otr"
    select_fields = [
        "otr.id AS otr__id",
        "otr.farm_id AS otr__farm_id",
        "otr.task_id AS otr__task_id",
        "otr.reporter_id AS otr__reporter_id",
        "otr.report_date AS otr__report_date",
        "otr.content AS otr__content",
        "otr.progress AS otr__progress",

        "ot.id AS ot__id",
        "ot.status AS ot__status",
        "ot.title AS ot__title",
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "operations_task",
            "alias": "ot",
            "on": "ot.id = otr.task_id"
        }
    ]

    nested_fields = {
        "task":{
            "table": "ot",
            "fields": ["id", "status", "title"],
            "is_list": False
        },
    }