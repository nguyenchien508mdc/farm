from apps.operations.repositories.taskreport.factory import get_taskreport_repository
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from apps.core.services.base_service import BaseService

class TaskreportService(BaseService):
    date_fields = ['report_date']
    string_fields = ['content']
    string_length_constraints = {
        'content': 500
    }
    integer_fields = ['progress']
    integer_constraints = {
        'progress': (0,100)
    }
    def __init__(self, current_user):
        super().__init__(get_taskreport_repository(), current_user)
        self.current_user = current_user
        self.set_value_defaults = {
            'reporter_id': self.current_user.id
        }