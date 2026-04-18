from apps.livestock.repositories.animaltype.factory import get_animal_type_repository

import os
from typing import Dict, List, Optional, Tuple, Any
from apps.core.services.base_service import BaseService

class AnimalTypeService(BaseService):
    file_fields = ["image"]
    boolean_fields = ["is_active"]
    integer_fields = ["average_lifespan", "maturity_age"]
    integer_constraints = {
        "average_lifespan": (0,100),
        "maturity_age": (0, 24*12)
    }
    string_fields = ["name", "description", "scientific_name"]
    string_length_constraints = {
        "name": 100, 
        "description": 1000, 
        "scientific_name": 255
    }

    upload_fields = ["image"]
    upload_folder = "animal_types"

    def __init__(self, current_user):
        super().__init__(get_animal_type_repository(), current_user)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["image"]), total