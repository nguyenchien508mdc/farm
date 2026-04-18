from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import animal_api, animaltype_api, breed_api

router = DefaultRouter()
router.register(r'animals', animal_api.AnimalViewSet, basename='animal')
router.register(r'animal-types', animaltype_api.AnimalTypeViewSet, basename='animaltype')
router.register(r'breeds', breed_api.BreedViewSet, basename='breed')

urlpatterns = [
    path('', include(router.urls)),
]
