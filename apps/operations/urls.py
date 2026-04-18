from django.urls import path
from django.views.generic import TemplateView

app_name = 'operations'

urlpatterns = [
    path('', TemplateView.as_view(template_name='blank_app.html'), name='operations'),
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='operations-dashboard'),
    path('task/', TemplateView.as_view(template_name='blank_app.html'), name='operations-task'),
    path('taskattachment/', TemplateView.as_view(template_name='blank_app.html'), name='operations-taskattachment'),
    path('taskcategory/', TemplateView.as_view(template_name='blank_app.html'), name='operations-taskcategory'),
    path('taskreport/', TemplateView.as_view(template_name='blank_app.html'), name='operations-taskreport'),

    path('careActivity/', TemplateView.as_view(template_name='blank_app.html'), name='operations-care-activity'),
    path('carePlan/', TemplateView.as_view(template_name='blank_app.html'), name='operations-care-plan'),
]
