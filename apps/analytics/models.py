# apps/analytics/models.py

from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.core.models import BaseModel

class Report(BaseModel):
    REPORT_TYPES = [
        ('production', _('Sản xuất')),
        ('financial', _('Tài chính')),
        ('inventory', _('Tồn kho')),
        ('sales', _('Bán hàng')),
        ('environment', _('Môi trường')),
    ]

    STATUS_CHOICES = [
        ('pending', _('Đang xử lý')),
        ('completed', _('Hoàn thành')),
        ('failed', _('Thất bại')),
    ]

    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='reports')
    report_type = models.CharField(_("Loại báo cáo"), max_length=20, choices=REPORT_TYPES)
    title = models.CharField(_("Tiêu đề"), max_length=255)
    description = models.TextField(_("Mô tả"), blank=True)
    start_date = models.DateField(_("Từ ngày"))
    end_date = models.DateField(_("Đến ngày"))
    generated_at = models.DateTimeField(_("Ngày tạo"), auto_now_add=True)
    generated_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True)
    file = models.FileField(_("File báo cáo"), upload_to='reports/', null=True, blank=True)
    status = models.CharField(_("Trạng thái"), max_length=20, choices=STATUS_CHOICES, default='pending')

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = _("Báo cáo")
        verbose_name_plural = _("Báo cáo")
        ordering = ['-generated_at']


class Dashboard(BaseModel):
    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='dashboards')
    name = models.CharField(_("Tên dashboard"), max_length=100)
    config = models.JSONField(_("Cấu hình"))
    is_default = models.BooleanField(_("Mặc định"), default=False)

    def __str__(self):
        return f"{self.farm.name} - {self.name}"

    class Meta:
        verbose_name = _("Bảng điều khiển")
        verbose_name_plural = _("Bảng điều khiển")
        unique_together = ('farm', 'name')


class ScheduledReport(BaseModel):
    REPORT_INTERVALS = [
        ('daily', _('Hàng ngày')),
        ('weekly', _('Hàng tuần')),
        ('monthly', _('Hàng tháng')),
    ]

    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='scheduled_reports')
    report_type = models.CharField(_("Loại báo cáo"), max_length=20, choices=Report.REPORT_TYPES)
    title = models.CharField(_("Tiêu đề báo cáo"), max_length=255)
    interval = models.CharField(_("Chu kỳ lặp"), max_length=10, choices=REPORT_INTERVALS)
    start_date = models.DateField(_("Bắt đầu từ ngày"))
    is_active = models.BooleanField(_("Đang hoạt động"), default=True)
    recipients = models.ManyToManyField('core.User', verbose_name=_("Người nhận"), blank=True)
    last_generated = models.DateTimeField(_("Gần nhất tạo"), null=True, blank=True)

    def __str__(self):
        return f"{self.farm.name} - {self.title} ({self.interval})"

    class Meta:
        verbose_name = _("Báo cáo định kỳ")
        verbose_name_plural = _("Báo cáo định kỳ")
        ordering = ['-start_date']

