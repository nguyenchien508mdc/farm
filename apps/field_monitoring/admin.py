from django.contrib import admin
from django.utils.html import format_html
from .models import FieldMonitoring

@admin.register(FieldMonitoring)
class FieldMonitoringAdmin(admin.ModelAdmin):
    list_display = (
        'farm', 'monitoring_date', 'monitored_object', 'location',
        'summary', 'has_data_file', 'has_data_json', 'thumbnail'
    )
    list_filter = ('farm', 'monitoring_date')
    search_fields = ('location', 'farm__name', 'summary')
    autocomplete_fields = ['farm']
    readonly_fields = ['thumbnail']

    def has_data_file(self, obj):
        return bool(obj.data_file)
    has_data_file.boolean = True
    has_data_file.short_description = "Có tệp"

    def has_data_json(self, obj):
        return bool(obj.data_json)
    has_data_json.boolean = True
    has_data_json.short_description = "Có JSON"

    def thumbnail(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" width="80" height="80" style="object-fit:cover;border-radius:4px;" />',
                obj.image.url
            )
        return "—"
    thumbnail.short_description = "Hình ảnh"
    thumbnail.admin_order_field = 'image'
