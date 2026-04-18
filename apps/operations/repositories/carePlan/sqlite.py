from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteCarePlanRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "operations_careplan"
    table_alias = "ocp"
    select_fields = [
        "ocp.id AS ocp__id",
        "ocp.farm_id AS ocp__farm_id",
        "ocp.content_type_id AS ocp__content_type_id",
        "ocp.object_id AS ocp__object_id",
        "ocp.name AS ocp__name",
        "ocp.start_date AS ocp__start_date",
        "ocp.end_date AS ocp__end_date",
        "ocp.details_file AS ocp__details_file",
        "ocp.care_type AS ocp__care_type",
        "ocp.notes AS ocp__notes",

        "la.id AS la__id",
        "la.breed_id AS la__breed_id",

        "lb.id AS lb__id",
        "lb.name AS lb__name",

        "cc.id AS cc__id",
        "cc.crop_type_id AS cc__crop_type_id",

        "ct.id AS ct__id",
        "ct.name AS ct__name",

        "dct.id AS dct__id",
        "dct.app_label AS dct__app_label",
        "dct.model AS dct__model",
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "django_content_type",
            "alias": "dct",
            "on": "ocp.content_type_id = dct.id"
        },
        {
            "type": "LEFT",
            "table": "crop_crop",
            "alias": "cc",
            "on": "ocp.object_id = cc.id AND dct.app_label = 'crop' AND dct.model = 'crop'"
        },
        {
            "type": "LEFT",
            "table": "livestock_animal",
            "alias": "la",
            "on": "ocp.object_id = la.id AND dct.app_label = 'livestock' AND dct.model = 'animal'"
        },
        {
            "type": "LEFT",
            "table": "livestock_breed",
            "alias": "lb",
            "on": "lb.id = la.breed_id"
        },
        {
            "type": "LEFT",
            "table": "crop_croptype",
            "alias": "ct",
            "on": "ct.id = cc.crop_type_id"
        },
    ]

    nested_fields = {
        "content_type": {
            "table": "dct",
            "fields": ["id", "app_label", "model"],
            "is_list": False
        },
        "animal": {
            "table": "la",
            "fields": ["id", "breed_id"],
            "is_list": False,
            "sub": {
                "breed": {
                    "table": "lb",
                    "fields": ["id", "name"],
                    "is_list": False
                }
            }
        },
        "crop": {
            "table": "cc",
            "fields": ["id", "crop_type_id"],
            "is_list": False,
            "sub": {
                "crop_type": {
                    "table": "ct",
                    "fields": ["id", "name"],
                    "is_list": False
                }
            }
        }
    }
