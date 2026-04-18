from rest_framework.permissions import IsAuthenticated
from apps.core.api.base_view_set import BaseViewSet
from apps.core.services.django_content_type_service import DjangoContentTypeService

class DjangoContentTypeAPIViewSet(BaseViewSet):
    permission_classes = [IsAuthenticated]
    service_class = DjangoContentTypeService


