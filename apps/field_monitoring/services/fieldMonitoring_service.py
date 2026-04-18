from apps.field_monitoring.repositories.fieldMonitoring.factory import getFieldMonitoringRepository
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from apps.core.services.base_service import BaseService

class FieldMonitoringService(BaseService):
    date_fields = ['monitoring_date']
    string_fields = ['location', 'gps_coordinates', 'summary']
    file_fields = ['data_file', 'image']
    
    upload_fields = [("image", "images"), ("data_file", "data")]
    upload_folder = "field_monitoring"
    
    def __init__(self, current_user):
        super().__init__(getFieldMonitoringRepository(), current_user)

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["data_file", "image"]), total
