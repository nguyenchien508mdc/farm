from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import notification_viewset

router = DefaultRouter()
router.register(r'notifications', notification_viewset.NotificationApiViewSet, basename='notifications')

urlpatterns = [
    path('', include(router.urls)),
]