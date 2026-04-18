from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional, Tuple

class AbstractTransactionRepository(ABC):
    @abstractmethod
    async def list(self, filters: Optional[Dict[str, Any]] = None, page: int = 1, page_size: int = 10, order_by: str = "id") -> Tuple[List[Dict], int]: ...
    
    @abstractmethod
    async def get(self, pk: int) -> Optional[Dict]: ...
    
    @abstractmethod
    async def create(self, data: Dict[str, Any]) -> Dict: ...
    
    @abstractmethod
    async def update(self, pk: int, data: Dict[str, Any]) -> Dict: ...
    
    @abstractmethod
    async def partial_update(self, pk: int, data: Dict[str, Any]) -> Dict: ...
    
    @abstractmethod
    async def delete(self, pk: int) -> None: ...