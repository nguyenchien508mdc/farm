from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import farm_api, document_api, membership_api

router = DefaultRouter()
router.register(r'farms', farm_api.FarmAPIView, basename='farm')
router.register(r'farm-memberships', membership_api.FarmMembershipAPIView, basename='farm-membership')
router.register(r'farm-documents', document_api.FarmDocumentAPIView, basename='farm-document')

urlpatterns = [
    path('', include(router.urls)),
]
