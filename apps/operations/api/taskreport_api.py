from apps.core.api.base_view_set import BaseViewSet
from ..services.taskreport_service import TaskreportService

class TaskreportViewSet(BaseViewSet):
    require_permission_check = True
    service_class = TaskreportService
    require_farm_id = True