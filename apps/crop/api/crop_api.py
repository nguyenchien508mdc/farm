from apps.crop.services.crop_service import CropService
from apps.core.api.base_view_set import BaseViewSet

class CropViewSet(BaseViewSet):
    service_class = CropService
    require_farm_id = True
    require_permission_check = True
    # enable_send_notification = False
    # approval_required_actions = {
    #     'create': True,
    #     'update': False,
    #     'partial_update': True,
    #     'destroy': True,
    #     'export': False,
    # }
    