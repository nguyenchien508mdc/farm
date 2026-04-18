from django.db import models 
from apps.core.models import BaseModel
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.translation import gettext_lazy as _
from django.db.models import TextChoices

class Role(TextChoices):
    ADMIN = 'admin', _('Quản trị viên')
    STAFF = 'staff', _('Nhân viên')
    CUSTOMER = 'customer', _('Khách hàng')

ROLE_CHOICES = [
        ('manager', 'Quản lý'),
        ('assistant_manager', 'Phó quản lý'),
        ('field_supervisor', 'Giám sát đồng ruộng'),
        ('farmer', 'Nông dân'),
        ('sales', 'Nhân viên bán hàng'),
    ]

NOTIFICATION_TYPE_CHOICES = [
    ('email', 'Email'), 
    ('telegram', 'Telegram'), 
    ('both', 'Email + Telegram'),
]

STATUS_CHOICES = [
    ('pending', 'Đang chờ'), 
    ('sent', 'Đã gửi'), 
    ('failed', 'Thất bại'), 
    ('read', 'Đã đọc'),
]

PRIORITY_CHOICES = [
    ('low', 'Thấp'), 
    ('normal', 'Bình thường'), 
    ('high', 'Cao'), 
    ('urgent', 'Khẩn cấp'),
]

class Notification(BaseModel):
    
    title = models.CharField(max_length=255)
    
    message = models.TextField()
    
    user = models.ForeignKey(to='core.User', null=True, blank=True, on_delete=models.CASCADE, related_name='notifications')
    
    target_user_role = models.CharField(max_length=20, choices=Role.choices, null=True, blank=True)
    
    farm = models.ForeignKey(to='farm.Farm', null=True, blank=True, on_delete=models.CASCADE)
    
    target_farm_role = models.CharField(max_length=30, choices=ROLE_CHOICES, null=True, blank=True)
    
    notification_type = models.CharField(max_length=20,  choices=NOTIFICATION_TYPE_CHOICES,  default='email')
    
    status = models.CharField(max_length=20,  choices=STATUS_CHOICES, default='pending')
    
    sent_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='normal')
    
    is_read = models.BooleanField(default=False)
    
    related_service_name = models.CharField(max_length=100, null=True, blank=True)
    
    related_object_id = models.PositiveIntegerField(null=True, blank=True)
    
    related_object_name = models.CharField(max_length=255, null=True, blank=True)
    
    expiration_date = models.DateTimeField(null=True, blank=True)
    
    action_url = models.URLField(max_length=500, null=True, blank=True)
    
    error_message = models.TextField(null=True, blank=True)
    

    def __str__(self):
        return str(self.title)

    class Meta:
        verbose_name = _("Thông báo")
        verbose_name_plural = _("Thông báo")
