from rest_framework.permissions import IsAuthenticated
from apps.core.api.base_view_set import BaseViewSet
from apps.core.services.tokenService import TokenService

class TokenViewSet(BaseViewSet):
    permission_classes = [IsAuthenticated]
    service_class = TokenService


