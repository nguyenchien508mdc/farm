from apps.core.api.base_view_set import BaseViewSet
from apps.core.services.configurationService import ConfigurationService

class ConfigurationAPIViewSet(BaseViewSet):
    require_permission_check = True
    service_class = ConfigurationService
    require_farm_id = True


