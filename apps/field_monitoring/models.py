from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from django.utils.translation import gettext_lazy as _
from apps.core.models import BaseModel

class FieldMonitoring(BaseModel):
    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='field_monitorings')

    content_type = models.ForeignKey(ContentType, on_delete=models.SET_NULL, null=True)
    object_id = models.PositiveIntegerField()
    monitored_object = GenericForeignKey('content_type', 'object_id')

    monitoring_date = models.DateTimeField(_("Thời điểm giám sát"), db_index=True)
    location = models.CharField(_("Vị trí"), max_length=100, blank=True)
    gps_coordinates = models.CharField(_("Tọa độ GPS"), max_length=50, blank=True)

    summary = models.TextField(_("Tóm tắt nội dung"), blank=True)

    # Cách 1: File upload (CSV, JSON, Excel...)
    data_file = models.FileField(_("Tệp dữ liệu giám sát"), upload_to='field_monitoring/data/', null=True, blank=True)

    # Cách 2: Payload JSON nếu không dùng file
    data_json = models.JSONField(_("Dữ liệu giám sát"), null=True, blank=True)

    image = models.ImageField(_("Hình ảnh hiện trường"), upload_to='field_monitoring/images/', null=True, blank=True)

    def __str__(self):
        return f"{self.monitored_object} @ {self.monitoring_date}"

    class Meta:
        verbose_name = _("Giám sát hiện trường")
        verbose_name_plural = _("Giám sát hiện trường")
        ordering = ['-monitoring_date']
        indexes = [
            models.Index(fields=['farm', 'monitoring_date']),
            models.Index(fields=['content_type', 'object_id']),
        ]
