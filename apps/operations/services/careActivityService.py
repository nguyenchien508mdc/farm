from apps.operations.repositories.careActivity.factory import getCareActivityRepository
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from apps.core.services.base_service import BaseService

class CareActivityService(BaseService):
    choice_fields = {
        'status': ['pending', 'assigned', 'in_progress', 'completed', 'cancelled'],
        'unit': ['kg', 'g', 't', 'l', 'ml', 'bag', 'sack', 'box', 'carton',
                'bottle', 'can', 'barrel', 'gallon', 'jar', 'vial', 'pack',
                'strip', 'tube', 'spray', 'ampoule', 'tablet', 'pill', 'dose',
                'unit', 'sample', 'set', 'bunch', 'pair', 'sheet', 'roll', 'percent', 'other'],
    }
    string_fields = ['notes', 'area']
    string_length_constraints = {
        'notes': 250, 
        'area': 100
    }
    file_fields = ['report_file']
    date_fields = ['date']
    float_fields = ['amount']
    float_constraints = {'amount': (0.0, 9999.0)}
    
    upload_fields = ["report_file"]
    upload_folder = "care_activities"
    
    def __init__(self, current_user):
        super().__init__(getCareActivityRepository(), current_user)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["report_file"]), total