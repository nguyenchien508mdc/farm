from apps.operations.repositories.taskattachment.factory import get_taskattachment_repository
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from apps.core.services.base_service import BaseService

class TaskattachmentService(BaseService):
    file_fields = ['file']
    string_fields = ['description']
    string_length_constraints = {
        'description': 250
    }
    def __init__(self, current_user):
        super().__init__(get_taskattachment_repository(), current_user)
        self.current_user = current_user
        self.set_value_defaults = {
            'uploaded_by_id': self.current_user.id
        }
    
    upload_folder = "task_attachments"
    upload_fields = ["file"]
    
    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["file"]), total
