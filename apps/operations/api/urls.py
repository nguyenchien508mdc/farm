from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import task_api, taskattachment_api, taskcategory_api, taskreport_api
from . import careActivityApi, carePlanApi

router = DefaultRouter()
router.register(r'tasks', task_api.TaskViewSet, basename='tasks')
router.register(r'task-attachments', taskattachment_api.TaskattachmentViewSet, basename='task-attachments')
router.register(r'task-categorys', taskcategory_api.TaskcategoryViewSet, basename='task-categorys')
router.register(r'task-reports', taskreport_api.TaskreportViewSet, basename='task-reports')

router.register(r'care-activitys', careActivityApi.CareActivityViewSet, basename='care-activitys')
router.register(r'care-plans', carePlanApi.CarePlanViewSet, basename='care-plans')

urlpatterns = [
    path('', include(router.urls)),
]