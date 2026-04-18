from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import reportApi, dashBoardApi, scheduledReportApi, scheduledReportRecipientsApi

router = DefaultRouter()
router.register(r'reports', reportApi.ReportViewSet, basename='reports')
router.register(r'dashBoards', dashBoardApi.DashboardViewSet, basename='dashboards')
router.register(r'scheduledReports', scheduledReportApi.ScheduledReportViewSet, basename='scheduledReports')
router.register(r'scheduledReportRecipients', scheduledReportRecipientsApi.ScheduledReportRecipientsViewSet, basename='scheduledReportRecipients')

urlpatterns = [
    path('', include(router.urls)),
]