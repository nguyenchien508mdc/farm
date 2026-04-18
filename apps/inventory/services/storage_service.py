
from apps.core.services.base_service import BaseService
from apps.inventory.repositories.storage.factory import get_storage_repository

class StorageService(BaseService):
    def __init__(self, current_user):
        repository = get_storage_repository()
        super().__init__(repository, current_user)