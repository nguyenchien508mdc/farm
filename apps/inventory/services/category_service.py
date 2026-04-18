from typing import Any, Dict, List, Optional, Tuple
from datetime import datetime
from asgiref.sync import sync_to_async
from django.core.files.storage import default_storage

from apps.core.services.base_service import BaseService
from apps.inventory.repositories.category.factory import get_category_repository


class CategoryService(BaseService):
    def __init__(self, current_user):
        repository = get_category_repository()
        super().__init__(repository, current_user)



