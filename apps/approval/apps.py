# apps/approval/apps.py
from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _

class ApprovalConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.approval'
    verbose_name = _("Hệ thống phê duyệt")
    
