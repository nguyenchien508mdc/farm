from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import harvest_api

router = DefaultRouter()
router.register(r'harvests', harvest_api.HarvestViewSet, basename='harvests')

urlpatterns = [
    path('', include(router.urls)),
]
