# apps/core/models.py
from django.db import models
import uuid
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _
from django.db.models import TextChoices

class BaseModel(models.Model):
    created_at = models.DateTimeField(_("Ngày tạo"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Cập nhật lần cuối"), auto_now=True)
    created_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='+')
    updated_by = models.ForeignKey('core.User', on_delete=models.SET_NULL, null=True, related_name='+')

    class Meta:
        abstract = True


class Role(TextChoices):
    ADMIN = 'admin', _('Quản trị viên')
    STAFF = 'staff', _('Nhân viên')
    CUSTOMER = 'customer', _('Khách hàng')

class User(AbstractUser, BaseModel):
    phone_number = models.CharField(_("Số điện thoại"), max_length=20, blank=True, null=True)
    address = models.TextField(_("Địa chỉ"), blank=True, null=True)
    is_verified = models.BooleanField(_("Đã xác minh"), default=False)
    is_online = models.BooleanField(_("Đang online"), default=False)
    date_of_birth = models.DateField(_("Ngày sinh"), blank=True, null=True)
    profile_picture = models.ImageField(_("Ảnh đại diện"), upload_to="user_profiles/", blank=True, null=True)
    role = models.CharField(_("Vai trò"), max_length=20, choices=Role.choices, default=Role.CUSTOMER)
    farms = models.ManyToManyField('farm.Farm', through='farm.FarmMembership', blank=True, through_fields=('user', 'farm'))
    current_farm = models.ForeignKey('farm.Farm', on_delete=models.SET_NULL, null=True, blank=True, related_name='current_users')

    def __str__(self):
        return self.get_full_name() or self.username

    class Meta:
        verbose_name = _("Người dùng")
        verbose_name_plural = _("Người dùng")


class Configuration(BaseModel):
    CONFIG_TYPES = [
        ('dashboard', 'Dashboard'),
        ('api', 'API'),
        ('report', 'Report'),
        ('system', 'System'),
        ('other', 'Other'),
    ]

    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='configurations', null=True, blank=True)
    config_type = models.CharField(max_length=20, choices=CONFIG_TYPES, default='dashboard')
    name = models.CharField(max_length=100)
    config = models.JSONField()
    description = models.TextField(blank=True, default='')
    version = models.PositiveIntegerField(default=1)
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        farm_name = self.farm.name if self.farm else "Global"
        return f"{farm_name} - {self.get_config_type_display()} - {self.name}"

    @classmethod
    def get_value(cls, name, default=None):
        try:
            return cls.objects.get(name=name).config
        except cls.DoesNotExist:
            return default

    class Meta:
        unique_together = ('farm', 'config_type', 'name')
        ordering = ['config_type', 'name']
        verbose_name = "Cấu hình"
        verbose_name_plural = "cấu hình"

class TokenType(TextChoices):
    RESET_PASSWORD = 'reset_password', _('Đặt lại mật khẩu')
    CHANGE_PASSWORD = 'change_password', _('Xác nhận đổi mật khẩu')
    REFRESH_TOKEN = 'refresh_token', _('Refresh Token')
    EMAIL_VERIFY = 'email_verify', _('Xác minh email')
    MAGIC_LOGIN = 'magic_login', _('Đăng nhập nhanh')
    OTHER = 'other', _('Khác')


class Token(BaseModel):
    user = models.ForeignKey('core.User', on_delete=models.CASCADE, related_name='tokens')
    token = models.TextField(_("Mã token"))
    token_type = models.CharField(_("Loại token"), max_length=30, choices=TokenType.choices)
    expires_at = models.DateTimeField(_("Hết hạn"))
    user_agent = models.TextField(_("Trình duyệt / Thiết bị"), blank=True, null=True)
    ip_address = models.GenericIPAddressField(_("Địa chỉ IP"), blank=True, null=True)
    is_used = models.BooleanField(default=False)
    session_id = models.UUIDField(_("Phiên đăng nhập"), default=uuid.uuid4, editable=False, db_index=True)

    class Meta:
        verbose_name = _("Token")
        verbose_name_plural = _("Token")
        indexes = [
            models.Index(fields=['token']),
            models.Index(fields=['token_type']),
            models.Index(fields=['expires_at']),
        ]

    def __str__(self):
        return f"{self.user} - {self.token_type}"
