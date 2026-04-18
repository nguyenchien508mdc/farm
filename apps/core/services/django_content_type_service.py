from typing import List, Optional, Dict, Tuple, Any
from apps.core.services.base_service import BaseService
from apps.core.repositories.djangoContentType.factory import get_django_content_type_repository

class DjangoContentTypeService(BaseService):
    def __init__(self, current_user):
        repository = get_django_content_type_repository()
        super().__init__(repository, current_user)