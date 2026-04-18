from django.urls import path
from django.views.generic import TemplateView

app_name = 'livestock'

urlpatterns = [
    path('', TemplateView.as_view(template_name='blank_app.html'), name='livestock'),
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='livestock-dashboard'),
    path('animal/', TemplateView.as_view(template_name='blank_app.html'), name='livestock-animal'),
    path('animaltype/', TemplateView.as_view(template_name='blank_app.html'), name='livestock-animaltype'),
    path('breed/', TemplateView.as_view(template_name='blank_app.html'), name='livestock-breed'),
]
