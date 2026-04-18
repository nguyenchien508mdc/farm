from apps.analytics.repositories.dashBoard.factory import getDashboardRepository
from apps.core.services.base_service import BaseService
from typing import List, Dict, Any, Optional
import datetime

class DashboardService(BaseService):
    string_fields = ['name']
    boolean_fields = ['is_default']
    def __init__(self, current_user):
        repository = getDashboardRepository()
        super().__init__(repository, current_user)