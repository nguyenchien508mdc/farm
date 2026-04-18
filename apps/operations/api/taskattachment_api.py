from apps.core.api.base_view_set import BaseViewSet
from ..services.taskattachment_service import TaskattachmentService


class TaskattachmentViewSet(BaseViewSet):
    require_permission_check = True
    service_class = TaskattachmentService
    require_farm_id = True