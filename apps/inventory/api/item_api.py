
from apps.core.api.base_view_set import BaseViewSet
from apps.inventory.services.item_service import ItemService


class ItemViewSet(BaseViewSet):
    require_permission_check = True
    service_class = ItemService
    require_farm_id = True

