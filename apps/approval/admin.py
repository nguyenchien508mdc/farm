# apps/approval/admin.py

from django.contrib import admin
from django.utils.html import format_html  # vẫn giữ để dùng badge
from django.utils.translation import gettext_lazy as _
from django.utils import timezone
from apps.approval.models import ApprovalRequest


@admin.register(ApprovalRequest)
class ApprovalRequestAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'request_type_display', 'requester_info', 'approver_info',
        'farm_name', 'status_badge', 'request_date', 'approval_date', 'related_object_text',
    )
    list_filter = ('status', 'farm', 'request_date')
    search_fields = (
        'requester__username', 'requester__email', 'approver__username',
        'farm__name', 'notes', 'response_notes',
    )
    readonly_fields = ('request_date', 'approval_date', 'related_object_text')
    fieldsets = (
        (_('Thông tin cơ bản'), {'fields': ('farm', 'status', 'request_date', 'approval_date')}),
        (_('Người liên quan'), {'fields': ('requester', 'approver')}),
        (_('Đối tượng liên quan'), {'fields': ('related_object_text',)}),
        (_('Nội dung'), {'fields': ('notes', 'response_notes')}),
    )

    def request_type_display(self, obj):
        return obj.data.get('service', 'Không rõ')  # hoặc tuỳ chỉnh
    request_type_display.short_description = _('Loại yêu cầu')

    def requester_info(self, obj):
        if obj.requester:
            return f"{obj.requester.username} ({obj.requester.email})"
        return "-"
    requester_info.short_description = _('Người yêu cầu')

    def approver_info(self, obj):
        if obj.approver:
            return f"{obj.approver.username} ({obj.approver.email})"
        return "-"
    approver_info.short_description = _('Người phê duyệt')

    def farm_name(self, obj):
        return obj.farm.name if obj.farm else "-"
    farm_name.short_description = _('Nông trại')
    farm_name.admin_order_field = 'farm__name'

    def status_badge(self, obj):
        colors = {
            'pending': 'orange',
            'approved': 'green',
            'rejected': 'red',
            'changes_requested': 'blue'
        }
        color = colors.get(obj.status, 'gray')
        return format_html(
            '<span style="padding:5px;background-color:{};color:#fff;border-radius:5px;">{}</span>',
            color, obj.get_status_display()
        )
    status_badge.short_description = _('Trạng thái')
    status_badge.admin_order_field = 'status'

    def related_object_text(self, obj):
        """
        Hiển thị tên đối tượng gốc (nếu có) dưới dạng text thay vì link.
        Dựa trên target_type và target_id từ `data`.
        """
        try:
            target_type = obj.data.get("target_type")
            target_id = obj.data.get("target_id")
            if not (target_type and target_id):
                return "-"
            return f"{target_type} #{target_id}"
        except Exception:
            return "-"
    related_object_text.short_description = _('Đối tượng liên quan')

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'requester', 'approver', 'farm',
        )

    def save_model(self, request, obj, form, change):
        if 'status' in form.changed_data and obj.status != 'pending':
            obj.approval_date = timezone.now()
        super().save_model(request, obj, form, change)
