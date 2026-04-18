from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import category_api, item_api, storage_api, supplier_api, transaction_api

router = DefaultRouter()
router.register(r'categories', category_api.CategoryViewSet, basename='categorys')
router.register(r'suppliers', supplier_api.SupplierViewSet, basename='suppliers')
router.register(r'items', item_api.ItemViewSet, basename='items')
router.register(r'transactions', transaction_api.TransactionViewSet, basename='transactions')
router.register(r'storages', storage_api.StorageViewSet, basename='storages')

urlpatterns = [
    path('', include(router.urls)),
]
