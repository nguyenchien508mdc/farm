from apps.livestock.repositories.breed.factory import get_breed_repository
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from apps.core.services.base_service import BaseService

class BreedService(BaseService):
    string_fields = ["name", "origin", "characteristics"]
    string_length_constraints = {
        "name": 100, 
        "origin": 100, 
        "characteristics": 255
    }
    def __init__(self, current_user):
        super().__init__(get_breed_repository(), current_user)

