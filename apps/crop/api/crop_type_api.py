from apps.crop.services.crop_type_service import CropTypeService
from apps.core.api.base_view_set import BaseViewSet

class CropTypeViewSet(BaseViewSet):
    require_permission_check = True
    service_class = CropTypeService
    require_farm_id = True
