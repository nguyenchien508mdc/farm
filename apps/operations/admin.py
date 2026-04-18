from django.contrib import admin
from .models import (
    TaskCategory, Task, TaskReport, TaskAttachment,
    CarePlan, CareActivity
)

@admin.register(TaskCategory)
class TaskCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'farm', 'color')
    search_fields = ('name', 'farm__name')
    list_filter = ('farm',)
    autocomplete_fields = ['farm']

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = (
        'title', 'farm', 'category', 'assigned_to', 'due_date',
        'priority', 'status', 'is_completed', 'completed_date'
    )
    list_filter = ('priority', 'status', 'due_date', 'farm', 'category')
    search_fields = (
        'title', 'description', 'assigned_to__username', 'assigned_to__email',
        'category__name'
    )
    autocomplete_fields = ['farm', 'assigned_by', 'assigned_to', 'category']
    readonly_fields = ('completed_date',)
    fieldsets = (
        (None, {
            'fields': (
                'title', 'description', 'farm', 'category', 'assigned_by', 'assigned_to',
                'start_date', 'due_date', 'priority', 'status', 'completed_date', 'area'
            )
        }),
        ('Liên kết đối tượng', {
            'fields': ('related_object_type', 'related_object_id'),
            'classes': ('collapse',),
        }),
    )

    @admin.display(boolean=True, description="Đã hoàn thành")
    def is_completed(self, obj):
        return obj.status == 'completed'

@admin.register(TaskReport)
class TaskReportAdmin(admin.ModelAdmin):
    list_display = ('task', 'reporter', 'report_date', 'progress')
    list_filter = ('report_date', 'farm')
    search_fields = ('task__title', 'reporter__username', 'content')
    autocomplete_fields = ['farm', 'task', 'reporter']
    readonly_fields = ('report_date',)
    fieldsets = (
        (None, {
            'fields': ('farm', 'task', 'reporter', 'report_date', 'content', 'progress')
        }),
    )

@admin.register(TaskAttachment)
class TaskAttachmentAdmin(admin.ModelAdmin):
    list_display = ('file', 'farm', 'task', 'task_report', 'uploaded_by', 'description')
    list_filter = ('farm',)
    search_fields = ('file', 'description', 'uploaded_by__username')
    autocomplete_fields = ['farm', 'task', 'task_report', 'uploaded_by']

@admin.register(CarePlan)
class CarePlanAdmin(admin.ModelAdmin):
    list_display = ('name', 'farm', 'care_type', 'start_date', 'end_date')
    list_filter = ('farm', 'care_type', 'start_date')
    search_fields = ('name', 'notes')
    autocomplete_fields = ['farm']
    fieldsets = (
        (None, {
            'fields': (
                'name', 'farm', 'care_type', 'start_date', 'end_date',
                'details_file', 'notes', 'content_type', 'object_id'
            )
        }),
    )

@admin.register(CareActivity)
class CareActivityAdmin(admin.ModelAdmin):
    list_display = (
        'care_plan', 'farm', 'date', 'status', 'task', 'item', 'amount', 'unit'
    )
    list_filter = ('farm', 'status', 'date')
    search_fields = ('notes', 'care_plan__name', 'item__name')
    autocomplete_fields = ['farm', 'care_plan', 'task', 'item']
    fieldsets = (
        (None, {
            'fields': (
                'farm', 'care_plan', 'task', 'date', 'area',
                'item', 'amount', 'unit', 'status',
                'report_file', 'notes'
            )
        }),
    )
