from typing import List, Optional, Dict, Tuple, Any
from apps.core.services.base_service import BaseService
from apps.farm.repositories.farm.factory import get_farm_repository


class FarmService(BaseService):
    boolean_fields: List[str] = ['is_active']
    file_fields: List[str] = ['logo', 'documents.file']
    slug_fields: List[str] = ['name']
    # soft_delete_fields = {'is_active': '0'}
    date_fields = [ 'established_date']
    float_fields = ['area']
    float_constraints = {
        'area': (1.0, 9999.0)
    }
    string_fields = ['name', 'location', 'description']
    string_length_constraints = {
        'name': 50, 
        'location': 150, 
        'description': 150
    }
    choice_fields = {'farm_type':['livestock', 'plant', 'mixed']}
    
    upload_fields = ['logo']  
    upload_folder = 'farm_logos'
    
    def __init__(self, current_user):
        repository = get_farm_repository()
        super().__init__(repository, current_user)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["logo", "documents.file"]), total