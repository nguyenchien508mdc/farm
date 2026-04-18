from apps.core.api.base_view_set import BaseViewSet
from ..services.taskcategory_service import TaskcategoryService


class TaskcategoryViewSet(BaseViewSet):
    require_permission_check = True
    service_class = TaskcategoryService
    require_farm_id = True