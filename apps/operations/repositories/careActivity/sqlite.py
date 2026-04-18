from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteCareActivityRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "operations_careactivity"
    table_alias = "oca"
    select_fields = [
        "oca.id AS oca__id",
        "oca.farm_id AS oca__farm_id",
        "oca.task_id AS oca__task_id",
        "oca.care_plan_id AS oca__care_plan_id",
        "oca.item_id AS oca__item_id",

        "oca.date AS oca__date",
        "oca.area AS oca__area",
        "oca.amount AS oca__amount",
        "oca.unit AS oca__unit",
        "oca.status AS oca__status",
        "oca.notes AS oca__notes",
        "oca.report_file AS oca__report_file",

        "i.id AS i__id",
        "i.name AS i__name",

        "ocp.id AS ocp__id",
        "ocp.name AS ocp__name",
        "ocp.care_type AS ocp__care_type",

        "ot.id AS ot__id",
        "ot.status AS ot__status",
        "ot.title AS ot__title",
        "ot.area AS ot__area",
    ]
    joins = [
        {
            "type": "LEFT",
            "table": "operations_careplan",
            "alias": "ocp",
            "on": "oca.care_plan_id = ocp.id"
        },
        {
            "type": "LEFT",
            "table": "inventory_inventoryitem",
            "alias": "i",
            "on": "oca.item_id = i.id"
        },
        {
            "type": "LEFT",
            "table": "operations_task",
            "alias": "ot",
            "on": "ot.id = oca.task_id"
        }
    ]

    nested_fields = {
        "care_plan":{
            "table": "ocp",
            "fields": ["id", "name", "care_type"],
            "is_list": False,
            
        },
        "item":{
            "table": "i",
            "fields": ["id", "name"],
            "is_list": False
        },
        "task":{
            "table": "ot",
            "fields": ["id", "status", "title", "area"],
            "is_list": False
        },
    }
