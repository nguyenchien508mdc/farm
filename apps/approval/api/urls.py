from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import approvalrequest_viewset

router = DefaultRouter()
router.register(r'approvalrequests', approvalrequest_viewset.ApprovalRequestApiViewSet, basename='approvalrequests')

urlpatterns = [
    path('', include(router.urls)),
]