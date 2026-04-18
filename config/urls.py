from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import RedirectView
from django.views.generic import TemplateView
from django.http import HttpResponse

def healthz(_): return HttpResponse("ok")

urlpatterns = [
    path('admin/', admin.site.urls),
    path('favicon.ico', RedirectView.as_view(url=settings.STATIC_URL + 'favicon.ico')),
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='dashboard'),

    # App URLs
    path('', include('apps.core.urls', namespace='core')),
    path('farm/', include('apps.farm.urls', namespace='farm')),
    path('crop/', include('apps.crop.urls', namespace='crop')),
    path('livestock/', include('apps.livestock.urls', namespace='livestock')),
    path('inventory/', include('apps.inventory.urls', namespace='inventory')),
    path('harvest/', include('apps.harvest.urls', namespace='harvest')),
    path('operations/', include('apps.operations.urls', namespace='operations')),
    path('field_monitoring/', include('apps.field_monitoring.urls', namespace='field_monitoring')),
    path('analytics/', include('apps.analytics.urls', namespace='analytics')),
    path('sales/', include('apps.sales.urls', namespace='sales')),
    path('approval/', include('apps.approval.urls', namespace='approval')),
    path('notification/', include('apps.notification.urls', namespace='notification')),
    
    # App api
    path('api/core/', include('apps.core.api.urls')),
    path('api/farm/', include('apps.farm.api.urls')),
    path('api/crop/', include('apps.crop.api.urls')),
    path('api/livestock/', include('apps.livestock.api.urls')),
    path('api/inventory/', include('apps.inventory.api.urls')),
    path('api/harvest/', include('apps.harvest.api.urls')),
    path('api/operations/', include('apps.operations.api.urls')),
    path('api/field_monitoring/', include('apps.field_monitoring.api.urls')),
    path('api/analytics/', include('apps.analytics.api.urls')),
    path('api/sales/', include('apps.sales.api.urls')),
    path('api/approval/', include('apps.approval.api.urls')),
    path('api/notification/', include('apps.notification.api.urls')),

    path("healthz/", healthz),
]+static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
