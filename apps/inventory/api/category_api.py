
from apps.core.api.base_view_set import BaseViewSet
from apps.inventory.services.category_service import CategoryService


class CategoryViewSet(BaseViewSet):
    require_permission_check = True
    service_class = CategoryService
    require_farm_id = True

    