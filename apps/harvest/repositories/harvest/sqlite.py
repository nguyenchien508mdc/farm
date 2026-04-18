from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteHarvestRepository(BaseSqliteRepository, BaseAbstrac):

    table_name = "harvest_harvest"
    table_alias = "h"

    select_fields = [
        # Harvest main fields
        "h.id AS h__id",
        "h.farm_id AS h__farm_id",
        "h.harvest_type AS h__harvest_type",
        "h.crop_id AS h__crop_id",
        "h.animal_id AS h__animal_id",
        "h.product_type AS h__product_type",

        "h.harvest_date AS h__harvest_date",
        "h.quantity AS h__quantity",
        "h.unit AS h__unit",
        "h.quality AS h__quality",

        "h.weight AS h__weight",
        "h.volume AS h__volume",

        "h.notes AS h__notes",
        "h.storage_location_id AS h__storage_location_id",

        "h.grade AS h__grade",
        "h.batch_number AS h__batch_number",
        "h.expiry_date AS h__expiry_date",
        "h.processing_method AS h__processing_method",
        "h.animal_status_after AS h__animal_status_after",

        # Storage
        "st.id AS st__id",
        "st.name AS st__name",
        "st.farm_id AS st__farm_id",

        # Crop
        "cc.id AS cc__id",
        "cc.variety AS cc__variety",
        "cc.status AS cc__status",
        "cc.planting_date AS cc__planting_date",
        "cc.harvest_date AS cc__harvest_date",
        "cc.area AS cc__area",
        "cc.expected_yield AS cc__expected_yield",
        "cc.actual_yield AS cc__actual_yield",
        "cc.notes AS cc__notes",
        "cc.crop_type_id AS cc__crop_type_id",

        # CropType
        "ct.id AS ct__id",
        "ct.name AS ct__name",
        "ct.scientific_name AS ct__scientific_name",
        "ct.description AS ct__description",
        "ct.growth_duration AS ct__growth_duration",
        "ct.optimal_temperature_min AS ct__optimal_temperature_min",
        "ct.optimal_temperature_max AS ct__optimal_temperature_max",
        "ct.optimal_ph_min AS ct__optimal_ph_min",
        "ct.optimal_ph_max AS ct__optimal_ph_max",

        # Animal
        "an.id AS an__id",
        "an.identification_number AS an__identification_number",
        "an.gender AS an__gender",
        "an.birth_date AS an__birth_date",
        "an.acquisition_date AS an__acquisition_date",
        "an.acquisition_source AS an__acquisition_source",
        "an.status AS an__status",
        "an.mother_id AS an__mother_id",
        "an.breed_id AS an__breed_id",

        # Breed
        "br.id AS br__id",
        "br.name AS br__name",
        "br.origin AS br__origin",
        "br.characteristics AS br__characteristics",
        "br.animal_type_id AS br__animal_type_id",

        # AnimalType
        "at.id AS at__id",
        "at.name AS at__name",
        "at.scientific_name AS at__scientific_name",
        "at.average_lifespan AS at__average_lifespan",
        "at.maturity_age AS at__maturity_age",
    ]

    joins = [
        # Storage
        {
            "type": "LEFT",
            "table": "inventory_storage",
            "alias": "st",
            "on": "h.storage_location_id = st.id"
        },

        # Crop
        {
            "type": "LEFT",
            "table": "crop_crop",
            "alias": "cc",
            "on": "h.crop_id = cc.id"
        },
        {
            "type": "LEFT",
            "table": "crop_croptype",
            "alias": "ct",
            "on": "cc.crop_type_id = ct.id"
        },

        # Animal
        {
            "type": "LEFT",
            "table": "livestock_animal",
            "alias": "an",
            "on": "h.animal_id = an.id"
        },
        {
            "type": "LEFT",
            "table": "livestock_breed",
            "alias": "br",
            "on": "an.breed_id = br.id"
        },
        {
            "type": "LEFT",
            "table": "livestock_animaltype",
            "alias": "at",
            "on": "br.animal_type_id = at.id"
        },
    ]

    nested_fields = {

        "storage": {
            "table": "st",
            "fields": ["id", "name", "farm_id"],
            "is_list": False,
        },

        "crop": {
            "table": "cc",
            "fields": [
                "id", "variety", "status", "planting_date", "harvest_date",
                "area", "expected_yield", "actual_yield", "notes", "crop_type_id"
            ],
            "is_list": False,
        },

        "crop_type": {
            "table": "ct",
            "fields": [
                "id", "name", "scientific_name", "description",
                "growth_duration",
                "optimal_temperature_min", "optimal_temperature_max",
                "optimal_ph_min", "optimal_ph_max"
            ],
            "is_list": False,
        },

        "animal": {
            "table": "an",
            "fields": [
                "id", "identification_number", "gender",
                "birth_date", "acquisition_date", "acquisition_source",
                "status", "mother_id", "breed_id"
            ],
            "is_list": False,
        },

        "breed": {
            "table": "br",
            "fields": ["id", "name", "origin", "characteristics", "animal_type_id"],
            "is_list": False,
        },

        "animal_type": {
            "table": "at",
            "fields": [
                "id", "name", "scientific_name",
                "average_lifespan", "maturity_age"
            ],
            "is_list": False,
        },
    }
