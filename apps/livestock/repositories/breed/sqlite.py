
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteBreedRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "livestock_breed"
    table_alias = "b"
    select_fields = [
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
    ]

    joins = [
        {
            "type": "LEFT",
            "table": "livestock_animaltype",
            "alias": "t",
            "on": "b.animal_type_id = t.id"
        },
    ]

    nested_fields = {
        "animal_type": {
            "table": "t",
            "fields": [
                "id", "farm_id", "name", "scientific_name", "description",
                "average_lifespan", "maturity_age", "image",
                "created_at", "created_by_id",
                "updated_at", "updated_by_id"
            ],
            "is_list": False
        }
    }
