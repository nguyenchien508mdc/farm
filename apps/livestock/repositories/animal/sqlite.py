
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteAnimalRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "livestock_animal"
    table_alias = "a"   
    select_fields = [
        # Animal (a)
        "a.id AS a__id",
        "a.farm_id AS a__farm_id",
        "a.breed_id AS a__breed_id",
        "a.identification_number AS a__identification_number",
        "a.gender AS a__gender",
        "a.birth_date AS a__birth_date",
        "a.acquisition_date AS a__acquisition_date",
        "a.acquisition_source AS a__acquisition_source",
        "a.status AS a__status",
        "a.mother_id AS a__mother_id",
        "a.notes AS a__notes",
        "a.created_at AS a__created_at",
        "a.created_by_id AS a__created_by_id",
        "a.updated_at AS a__updated_at",
        "a.updated_by_id AS a__updated_by_id",

        # Breed (b)
        "b.id AS b__id",
        "b.farm_id AS b__farm_id",
        "b.animal_type_id AS b__animal_type_id",
        "b.name AS b__name",
        "b.origin AS b__origin",
        "b.characteristics AS b__characteristics",
        "b.created_at AS b__created_at",
        "b.created_by_id AS b__created_by_id",
        "b.updated_at AS b__updated_at",
        "b.updated_by_id AS b__updated_by_id",

        # AnimalType (t)
        "t.id AS t__id",
        "t.farm_id AS t__farm_id",
        "t.name AS t__name",
        "t.scientific_name AS t__scientific_name",
        "t.description AS t__description",
        "t.average_lifespan AS t__average_lifespan",
        "t.maturity_age AS t__maturity_age",
        "t.image AS t__image",
        "t.created_at AS t__created_at",
        "t.created_by_id AS t__created_by_id",
        "t.updated_at AS t__updated_at",
        "t.updated_by_id AS t__updated_by_id",
        
        #
        "m.id AS m__id",
        "m.identification_number AS m__identification_number"

    ]

    joins = [
        {
            "type": "LEFT",
            "table": "livestock_breed",
            "alias": "b",
            "on": "a.breed_id = b.id"
        },
        {
            "type": "LEFT",
            "table": "livestock_animaltype",
            "alias": "t",
            "on": "b.animal_type_id = t.id"
        },
        {
            "type": "LEFT",
            "table": "livestock_animal",
            "alias": "m",
            "on": "a.mother_id = m.id"
        }
    ]

    nested_fields = {
        "breed": {
            "table": "b",
            "fields": [
                "id", "farm_id", "animal_type_id", "name",
                "origin", "characteristics",
                "created_at", "created_by_id",
                "updated_at", "updated_by_id"
            ],
            "is_list": False
        },
        "animal_type": {
            "table": "t",
            "fields": [
                "id", "farm_id", "name", "scientific_name", "description",
                "average_lifespan", "maturity_age", "image",
                "created_at", "created_by_id",
                "updated_at", "updated_by_id"
            ],
            "is_list": False
        },
        "mother": {
            "table": "m",
            "fields": ["id", "identification_number"],
            "is_list": False
        }
    }
