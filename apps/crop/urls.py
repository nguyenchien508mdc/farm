#apps\crop\urls.py
from django.urls import path
from django.views.generic import TemplateView

app_name = 'crop'

urlpatterns = [
    path('', TemplateView.as_view(template_name='blank_app.html'), name='crop-list'),
    path('types/', TemplateView.as_view(template_name='blank_app.html'), name='crop-types'),
    path('stages/', TemplateView.as_view(template_name='blank_app.html'), name='crop-types'),
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='crop-dashboard')
]
