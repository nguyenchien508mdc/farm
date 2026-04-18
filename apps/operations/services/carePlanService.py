from apps.operations.repositories.carePlan.factory import getCarePlanRepository
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from apps.core.services.base_service import BaseService

class CarePlanService(BaseService):
    choice_fields = {'care_type': ['watering','fertilizing','pest_control','vaccination','health_check','grazing','milking','environment_control','feeding','pruning','harvesting','maintenance','processing','water_management',
                                   'quality_check','transportation','preparation','packaging','sales','other']}
    string_fields = ['notes', 'name']
    string_length_constraints = {
        'notes': 250,
        'name': 50
    }
    date_fields = ['start_date', 'end_date']
    file_fields = ['details_file']
    
    upload_fields = ["details_file"]
    upload_folder = "care_plans"
    
    def __init__(self, current_user):
        super().__init__(getCarePlanRepository(), current_user)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["details_file"]), total