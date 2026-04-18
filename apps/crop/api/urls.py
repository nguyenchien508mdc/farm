# apps/crop/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import crop_api, crop_type_api, crop_stage_api 

router = DefaultRouter()
router.register(r'crops', crop_api.CropViewSet, basename='crops')
router.register(r'crop-types', crop_type_api.CropTypeViewSet, basename='crop-types')
router.register(r'crop-stages', crop_stage_api.CropStageViewSet, basename='crop-stages')

urlpatterns = [
    path('', include(router.urls)),
]
