
from apps.core.api.base_view_set import BaseViewSet
from apps.crop.services.crop_stage_service import CropStageService


class CropStageViewSet(BaseViewSet):
    require_permission_check = True
    service_class = CropStageService

