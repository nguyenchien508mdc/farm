from apps.analytics.repositories.report.factory import getReportRepository
from apps.core.services.base_service import BaseService
from typing import List
from datetime import date

class ReportService(BaseService):
    date_fields = ['start_date', 'end_date', 'generated_at']
    string_fields = ['description', 'title', 'report_type']
    file_fields = ['file']
    choice_fields = {'status': ['pending', 'completed', 'failed'], 'report_type': ['production', 'financial', 'inventory', 'sales', 'environment']}
    
    def __init__(self, current_user):
        repository = getReportRepository()
        super().__init__(repository, current_user)
        self.current_user = current_user
        self.set_value_defaults = {
            'generated_at': date.today(),
            'generated_by_id': self.current_user.id  
        }
    
    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["file"]), total
