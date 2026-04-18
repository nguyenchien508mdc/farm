# apps/crop/repositories/crop/sqlite.py
from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteCropRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "crop_crop"
    table_alias = "cc"

    select_fields = [
        "cc.id AS cc__id",
        "cc.farm_id AS cc__farm_id",
        "cc.crop_type_id AS cc__crop_type_id",
        "cc.variety AS cc__variety",
        "cc.status AS cc__status",
        "cc.planting_date AS cc__planting_date",
        "cc.harvest_date AS cc__harvest_date",
        "cc.area AS cc__area",
        "cc.expected_yield AS cc__expected_yield",
        "cc.actual_yield AS cc__actual_yield",
        "cc.notes AS cc__notes",

        "ct.id AS ct__id",
        "ct.name AS ct__name",
        "ct.scientific_name AS ct__scientific_name",
        "ct.description AS ct__description",
        "ct.growth_duration AS ct__growth_duration",
        "ct.optimal_temperature_min AS ct__optimal_temperature_min",
        "ct.optimal_temperature_max AS ct__optimal_temperature_max",
        "ct.optimal_ph_min AS ct__optimal_ph_min",
        "ct.optimal_ph_max AS ct__optimal_ph_max",
        "ct.image AS ct__image",

        "cs.id AS cs__id",
        "cs.name AS cs__name",
        "cs.start_date AS cs__start_date",
        "cs.end_date AS cs__end_date",
        "cs.description AS cs__description",
        "cs.completed AS cs__completed"
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "crop_croptype",
            "alias": "ct",
            "on": "cc.crop_type_id = ct.id"
        },
        {
            "type": "LEFT",
            "table": "crop_cropstage",
            "alias": "cs",
            "on": "cs.crop_id = cc.id"
        }
    ]

    nested_fields = {
        "croptype": {
            "table": "ct",
            "fields": [
                "name", "scientific_name", "description", "growth_duration",
                "optimal_temperature_min", "optimal_temperature_max",
                "optimal_ph_min", "optimal_ph_max", "image"
            ],
            "is_list": False,
        },
        "cropstage": {
            "table": "cs",
            "fields": [
                "name", "start_date", "end_date", "description", "completed"
            ],
            "is_list": True,
        }
    }

    async def list(self, filters=None, page=1, page_size=10, order_by="cc.id"):
        return await super().list(filters, page, page_size, order_by, group_by="cc.id")
