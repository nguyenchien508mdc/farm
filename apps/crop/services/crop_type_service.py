from apps.crop.repositories.crop_type.factory import get_crop_type_repository
from apps.core.services.base_service import BaseService
from typing import List

class CropTypeService(BaseService):
    file_fields: List[str] = ['image']
    string_fields = ['name', 'scientific_name', 'description']
    # choice_fields = {'name':['vegetable','fruit','grain','herb','flower','tuber','legume','root','leafy','spice','tree','vine','aquatic','medicinal','oilseed','fiber','forage','mushroom','ornamental','other']}
    string_length_constraints = {
        'name': 50, 
        'scientific_name': 50, 
        'description' :250
    }
    float_fields = ['optimal_temperature_min', 'optimal_temperature_max', 'optimal_ph_min', 'optimal_ph_max']
    float_constraints = {
        'optimal_temperature_min': (-150, 150), 
        'optimal_temperature_max': (-150, 150), 
        'optimal_ph_min': (0,14), 
        'optimal_ph_max': (0,14)
    }
    
    upload_fields = ['image']  
    upload_folder = 'crop_types'

    def __init__(self, current_user):
        repository = get_crop_type_repository()
        super().__init__(repository, current_user)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["image"]), total