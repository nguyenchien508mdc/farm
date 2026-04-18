from apps.analytics.repositories.scheduledReport.factory import getScheduledReportRepository
from apps.core.services.base_service import BaseService
from typing import List

class ScheduledReportService(BaseService):
    choice_fields = {'interval': ['daily', 'weekly', 'monthly'], 'report_type': ['production', 'financial', 'inventory', 'sales', 'environment']}
    string_fields = ['title']
    string_length_constraints = {'title':250}
    date_fields = ['start_date', 'last_generated']
    boolean_fields = ['is_active']

    def __init__(self, current_user):
        repository = getScheduledReportRepository()
        super().__init__(repository, current_user)
