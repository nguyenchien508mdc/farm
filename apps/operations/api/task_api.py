from apps.core.api.base_view_set import BaseViewSet
from ..services.task_service import TaskService


class TaskViewSet(BaseViewSet):
    require_permission_check = True
    service_class = TaskService
    require_farm_id = True