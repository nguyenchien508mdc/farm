from apps.operations.repositories.taskcategory.factory import get_taskcategory_repository
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from apps.core.services.base_service import BaseService

class TaskcategoryService(BaseService):
    string_fields = ['name', 'description', 'color']
    string_length_constraints = {
        'name': 100, 
        'description': 250, 
        'color': 20
    }
    def __init__(self, current_user):
        super().__init__(get_taskcategory_repository(), current_user)