from typing import List, Optional, Dict, Tuple, Any
from apps.core.services.base_service import BaseService
from apps.core.repositories.configuration.factory import getConfigurationRepository

class ConfigurationService(BaseService):
    def __init__(self, current_user):
        repository = getConfigurationRepository()
        super().__init__(repository, current_user)