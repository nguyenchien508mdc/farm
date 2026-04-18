from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import fieldMonitoringApi

router = DefaultRouter()
router.register(r'field-monitorings', fieldMonitoringApi.FieldMonitoringViewSet, basename='field-monitorings')

urlpatterns = [
    path('', include(router.urls)),
]