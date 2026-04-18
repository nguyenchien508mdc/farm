# apps/crop/repositories/crop/base.py

from abc import ABC, abstractmethod

class AbstractCropRepository(ABC):

    @abstractmethod
    async def list_by_farm_id(self, farm_id: int) -> list[dict]:
        """Lấy danh sách cây trồng theo farm_id"""
        pass
