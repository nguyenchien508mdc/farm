
from apps.core.api.base_view_set import BaseViewSet
from ..services.fieldMonitoring_service import FieldMonitoringService


class FieldMonitoringViewSet(BaseViewSet):
    require_permission_check = True
    service_class = FieldMonitoringService
    require_farm_id = True