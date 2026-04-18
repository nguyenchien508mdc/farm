#apps\core\admin.py
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Configuration, Token, TokenType
from django_json_widget.widgets import JSONEditorWidget
from django.db import models

@admin.register(User)
class CustomUserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'role', 'is_verified', 'is_staff', 'is_online')
    list_filter = ('role', 'is_verified', 'is_staff', 'is_superuser')
    search_fields = ('username', 'email', 'phone_number', 'role')

    fieldsets = (
        (None, {'fields': ('username', 'password')}),
        ('Thông tin cá nhân', {
            'fields': (
                'first_name', 'last_name', 'email',
                'phone_number', 'date_of_birth',
                'profile_picture', 'address'
            )
        }),
        ('Phân quyền', {
            'fields': (
                'role', 'is_verified',
                'is_active', 'is_staff',
                'is_superuser', 'groups',
                'user_permissions'
            )
        }),
        ('Thông tin hệ thống', {'fields': ('last_login', 'date_joined', 'is_online')}),
        ('Liên kết nông trại', {'fields': ('current_farm',)}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'username', 'email',
                'password1', 'password2',
                'role', 'is_verified'
            ),
        }),
    )


@admin.register(Configuration)
class ConfigurationAdmin(admin.ModelAdmin):
    list_display = (
        'name', 'config_type', 'get_farm_name', 'version', 'is_default', 'is_active', 'short_description'
    )
    list_filter = (
        'config_type', 'is_default', 'is_active', 'farm',
    )
    search_fields = ('name', 'description')
    ordering = ('config_type', 'name')

    readonly_fields = ('version',)

    def get_farm_name(self, obj):
        return obj.farm.name if obj.farm else "Global"
    get_farm_name.short_description = 'Farm'

    def short_description(self, obj):
        return (obj.description[:50] + '...') if obj.description and len(obj.description) > 50 else obj.description
    short_description.short_description = 'Description'

    formfield_overrides = {
        models.JSONField: {'widget': JSONEditorWidget(mode='view')}  # hoặc 'tree', 'code'
    }

@admin.register(Token)
class TokenAdmin(admin.ModelAdmin):
    list_display = (
        'user', 'token_type', 'expires_at', 'is_used', 'ip_address', 'short_token'
    )
    list_filter = ('token_type', 'is_used', 'expires_at')
    search_fields = ('token', 'user__username', 'user__email', 'ip_address', 'user_agent')
    readonly_fields = ('created_at', 'updated_at')
    ordering = ('-created_at',)

    def short_token(self, obj):
        # Rút gọn token dài cho dễ xem trong admin
        return obj.token[:10] + '...' if obj.token and len(obj.token) > 13 else obj.token
    short_token.short_description = "Token"