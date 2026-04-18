from django.urls import path
from django.views.generic import TemplateView
app_name = 'inventory'

urlpatterns = [
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='inventory-dashboard'),
    path('categories/', TemplateView.as_view(template_name='blank_app.html'), name='inventory-categories'),
    path('transactions/', TemplateView.as_view(template_name='blank_app.html'), name='inventory-transactions'),
    path('suppliers/',TemplateView.as_view(template_name='blank_app.html'),name='inventory-suppliers'),
    path('items/',TemplateView.as_view(template_name='blank_app.html'),name='inventory-items'),
    path('storages/',TemplateView.as_view(template_name='blank_app.html'),name='inventory-storages'),
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='inventory-dashboard'),
]
