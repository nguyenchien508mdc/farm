from typing import Any, Dict, List, Optional, Tuple
from apps.core.services.base_service import BaseService
from apps.inventory.repositories.transaction.factory import get_transaction_repository

class TransactionService(BaseService):
    def __init__(self, current_user):
        repository = get_transaction_repository()
        super().__init__(repository, current_user)
