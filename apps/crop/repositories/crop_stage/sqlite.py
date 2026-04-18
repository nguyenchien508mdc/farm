from apps.core.repositories.base_abstrac import BaseAbstrac
from apps.core.repositories.base_sqlite import BaseSqliteRepository

class SqliteCropStageRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "crop_cropstage"
    table_alias = "cs"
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
        "cs.crop_id AS cs__crop_id",
        "cs.start_date AS cs__start_date",
        "cs.end_date AS cs__end_date",
        "cs.description AS cs__description",
        "cs.completed AS cs__completed"
    ]
    
    joins = [
        {
            "type": "LEFT",
            "table": "crop_crop",
            "alias": "cc",
            "on": "cs.crop_id = cc.id"
        },
        {
            "type": "LEFT",
            "table": "crop_croptype",
            "alias": "ct",
            "on": "cc.crop_type_id = ct.id"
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
        "crop": {
            "table": "cc",
            "fields": [ "id", "farm_id" , "crop_type_id", "variety", "status",
                "planting_date", "harvest_date", "area", "expected_yield", "actual_yield", "notes"
            ],
            "is_list": False,
        }
    }
        
    async def list(self, filters = None, page = 1, page_size = 10, order_by = "cs.id"):
        return await super().list(filters, page, page_size, order_by, group_by= "cs.id")
