from django.contrib import admin
from .models import Harvest

@admin.register(Harvest)
class HarvestAdmin(admin.ModelAdmin):
    list_display = ('id', 'farm', 'crop', 'animal', 'harvest_type', 'product_type', 'harvest_date', 'quantity', 'unit', 'quality', 'storage_location')
    list_filter = ('farm', 'quality', 'harvest_type', 'harvest_date')
    search_fields = ('farm__name', 'crop__crop_type__name', 'animal__name')
    autocomplete_fields = ['farm', 'crop', 'animal']
    readonly_fields = ('id',)

    fieldsets = (
        (None, {
            'fields': ('id', 'farm', 'crop', 'animal', 'harvest_type', 'product_type', 'harvest_date', 'quantity', 'unit', 'quality')
        }),
        ('Thông tin bổ sung', {
            'classes': ('collapse',),
            'fields': ('weight', 'volume', 'storage_location', 'grade', 'batch_number', 'expiry_date', 'processing_method', 'animal_status_after', 'notes'),
        }),
    )
