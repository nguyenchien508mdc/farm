from apps.analytics.repositories.scheduledReportRecipients.factory import getScheduledReportRecipientsRepository
from apps.core.services.base_service import BaseService
from typing import List

class ScheduledReportRecipientsService(BaseService):
    
    def __init__(self, current_user):
        repository = getScheduledReportRecipientsRepository()
        super().__init__(repository, current_user)
