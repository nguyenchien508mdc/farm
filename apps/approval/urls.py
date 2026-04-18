# approval/urls.py
from django.urls import path
from django.views.generic import TemplateView

app_name = "approval"

urlpatterns = [
    path('request/', TemplateView.as_view(template_name='blank_app.html'), name='approval-request'),
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='approval-dashboard')
    
]