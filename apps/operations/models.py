# apps/operations/models.py
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator, MaxValueValidator
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from apps.core.models import BaseModel
UNIT_CHOICES = [
        ('kg', 'Kilogram'),
        ('g', 'Gram'),
        ('t', 'Tấn'),
        ('l', 'Lít'),
        ('ml', 'Mililit'),
        ('bag', 'Bao'),
        ('sack', 'Bao tải'),
        ('box', 'Thùng'),
        ('carton', 'Thùng carton'),
        ('bottle', 'Chai'),
        ('can', 'Can'),
        ('barrel', 'Thùng phuy'),
        ('gallon', 'Gallon'),
        ('jar', 'Hũ / lọ'),
        ('vial', 'Lọ nhỏ / ống tiêm'),
        ('pack', 'Gói'),
        ('strip', 'Vỉ'),
        ('tube', 'Tuýp'),
        ('spray', 'Bình xịt'),
        ('ampoule', 'Ống thuốc'),
        ('tablet', 'Viên'),
        ('pill', 'Viên nén'),
        ('dose', 'Liều'),
        ('unit', 'Cái'),
        ('set', 'Bộ'),
        ('bunch', 'Nắm / bó'),
        ('pair', 'Cặp'),
        ('sheet', 'Tờ'),
        ('roll', 'Cuộn'),
        ('percent', '%'),
        ('sample', 'Mẫu'),
        ('other', 'Khác'),
    ]

PRIORITY_CHOICES = [
        ('low', 'Thấp'),
        ('medium', 'Trung bình'),
        ('high', 'Cao'),
        ('urgent', 'Khẩn cấp'),
    ]

STATUS_CHOICES = [
        ('pending', 'Chờ thực hiện'),
        ('assigned', 'Đã giao'),
        ('in_progress', 'Đang thực hiện'),
        ('completed', 'Hoàn thành'),
        ('cancelled', 'Đã hủy'),
    ]

CARE_TYPE_CHOICES = [
    ('watering', 'Tưới nước'),
    ('fertilizing', 'Bón phân'),
    ('pest_control', 'Phòng trừ sâu bệnh'),
    ('vaccination', 'Tiêm phòng'),
    ('health_check', 'Kiểm tra sức khỏe'),
    ('grazing', 'Chăn thả'),
    ('milking', 'Vắt sữa'),
    ('environment_control', 'Điều khiển môi trường'),
    ('feeding', 'Cho ăn'),
    ('pruning', 'Tỉa cành'),
    ('harvesting', 'Thu hoạch'),
    ('maintenance', 'Bảo dưỡng'),
    ('processing', 'Chế biến'),
    ('water_management', 'Quản lý nước'),
    ('quality_check', 'Kiểm tra chất lượng'),
    ('transportation', 'Vận chuyển'),
    ('preparation', 'Chuẩn bị'),
    ('packaging', 'Đóng gói'),
    ('sales', 'Xuất bán'),
    ('other', 'Khác'),
]

class TaskCategory(BaseModel):
    name = models.CharField(_("Tên danh mục"), max_length=100)
    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='task_categories')
    description = models.TextField(_("Mô tả"), blank=True)
    color = models.CharField(_("Màu sắc hiển thị"), max_length=20, default='#4CAF50')

    def __str__(self):
        return f"Danh mục {self.name}"

    class Meta:
        verbose_name = _("Danh mục công việc")
        verbose_name_plural = _("Danh mục công việc")
        unique_together = ('name', 'farm')

class Task(BaseModel):
    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='tasks')
    category = models.ForeignKey(TaskCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    title = models.CharField(_("Tiêu đề"), max_length=255)
    description = models.TextField(_("Mô tả"), blank=True)
    assigned_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_tasks')
    assigned_to = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    start_date = models.DateField(_("Ngày bắt đầu"))
    due_date = models.DateField(_("Hạn hoàn thành"))
    completed_date = models.DateField(_("Ngày hoàn thành"), null=True, blank=True)
    priority = models.CharField(_("Ưu tiên"), max_length=20, choices=PRIORITY_CHOICES, default='medium')
    status = models.CharField(_("Trạng thái"), max_length=20, choices=STATUS_CHOICES, default='pending')
    area = models.CharField(_("Khu vực"), max_length=100, blank=True)
    related_object_type = models.ForeignKey(ContentType, on_delete=models.SET_NULL, null=True, blank=True)
    related_object_id = models.PositiveIntegerField(null=True, blank=True)
    related_object = GenericForeignKey('related_object_type', 'related_object_id')

    def __str__(self):
        return f"Công việc {self.title}"

    class Meta:
        verbose_name = _("Công việc")
        verbose_name_plural = _("Công việc")
        ordering = ['-due_date']
        indexes = [
            models.Index(fields=['farm', 'status']),
            models.Index(fields=['assigned_to', 'due_date']),
        ]

class TaskReport(BaseModel):
    farm = models.ForeignKey('farm.Farm', on_delete=models.SET_NULL, null=True, blank=True, related_name="task_reports")
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='reports')
    reporter = models.ForeignKey('core.User', on_delete=models.CASCADE, related_name='task_reports')
    report_date = models.DateField(_("Ngày báo cáo"), auto_now_add=True)
    content = models.TextField(_("Nội dung báo cáo"))
    progress = models.PositiveIntegerField(_("Tiến độ (%)"), validators=[MinValueValidator(0), MaxValueValidator(100)])

    def __str__(self):
        return f"Báo cáo - {self.task.title}"

    class Meta:
        verbose_name = _("Báo cáo công việc")
        verbose_name_plural = _("Báo cáo công việc")
        ordering = ['-report_date']

class TaskAttachment(BaseModel):
    farm = models.ForeignKey('farm.Farm', on_delete=models.SET_NULL, null=True, blank=True, related_name="task_attachments")
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='attachments', null=True, blank=True)
    task_report = models.ForeignKey(TaskReport, on_delete=models.CASCADE, related_name='attachments', null=True, blank=True)
    file = models.FileField(_("File đính kèm"), upload_to='task_attachments/')
    description = models.CharField(_("Mô tả"), max_length=255, blank=True)
    uploaded_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True)

    def __str__(self):
        return f"{self.file.name}"

    class Meta:
        verbose_name = _("File đính kèm công việc")
        verbose_name_plural = _("File đính kèm công việc")

class CarePlan(BaseModel):
    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='care_plans')

    content_type = models.ForeignKey(ContentType, on_delete=models.SET_NULL, null=True)
    object_id = models.PositiveIntegerField()
    related_plan = GenericForeignKey('content_type', 'object_id')

    name = models.CharField(_("Tên kế hoạch"), max_length=255)
    care_type = models.CharField(_("Loại chăm sóc"), max_length=30, choices=CARE_TYPE_CHOICES, blank=True, null=True)
    start_date = models.DateField(_("Ngày bắt đầu"))
    end_date = models.DateField(_("Ngày kết thúc"), null=True, blank=True)
    details_file = models.FileField(_("Tệp hướng dẫn / chi tiết"), upload_to='care_plans/', blank=True, null=True)
    notes = models.TextField(_("Ghi chú"), blank=True)

    def __str__(self):
        return f"{self.name} ({self.care_type})"

    class Meta:
        verbose_name = _("Kế hoạch chăm sóc")
        verbose_name_plural = _("Kế hoạch chăm sóc")

class CareActivity(BaseModel):
    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='care_activities')
    care_plan = models.ForeignKey('CarePlan', on_delete=models.CASCADE, related_name='activities')
    task = models.OneToOneField('operations.Task', on_delete=models.SET_NULL, null=True, blank=True)
    item = models.ForeignKey('inventory.InventoryItem', on_delete=models.SET_NULL, null=True, blank=True)

    date = models.DateField(_("Ngày thực hiện"))
    area = models.CharField(_("Diện tích / Khu vực"), max_length=100, null=True, blank=True)
    
    amount = models.FloatField(_("Số lượng"), null=True, blank=True)
    unit = models.CharField(_("Đơn vị"), max_length=10, choices=UNIT_CHOICES, null=True, blank=True)

    status = models.CharField(_("Trạng thái"), max_length=20, choices=STATUS_CHOICES, default='pending', null=True, blank=True)

    report_file = models.FileField(_("Báo cáo / hình ảnh"), upload_to='care_activities/', null=True, blank=True)
    notes = models.TextField(_("Ghi chú"), blank=True)

    def __str__(self):
        return f"Care activity on {self.date} ({self.care_plan.care_type})"

    class Meta:
        verbose_name = _("Hoạt động chăm sóc")
        verbose_name_plural = _("Hoạt động chăm sóc")
