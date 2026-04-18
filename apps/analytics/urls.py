from django.urls import path
from django.views.generic import TemplateView

app_name = 'analytics'

urlpatterns = [
    path('scheduledReports/', TemplateView.as_view(template_name='blank_app.html'), name='scheduledReports'),
    path('reports/', TemplateView.as_view(template_name='blank_app.html'), name='reports'),
    path('dashBoards/', TemplateView.as_view(template_name='blank_app.html'), name='dashBoards'),
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='analytics-dashboard'),
    path('scheduledReportRecipients/', TemplateView.as_view(template_name='blank_app.html'), name='scheduledReportRecipients'),
]