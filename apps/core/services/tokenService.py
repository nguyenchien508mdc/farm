from typing import List, Optional, Dict, Tuple, Any
from apps.core.services.base_service import BaseService
from apps.core.repositories.token.factory import getTokenRepository

class TokenService(BaseService):
    def __init__(self, current_user):
        repository = getTokenRepository()
        super().__init__(repository, current_user)