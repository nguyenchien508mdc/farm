from django.contrib import admin
from .models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = (
        
        'title',
        
        'message',
        
        'user',
        
        'target_user_role',
        
        'farm',
        
        'target_farm_role',
        
        'notification_type',
        
        'status',
        
        'sent_at',
        
        'created_at',
        
        'priority',
        
        'is_read',
        
        'related_service_name',
        
        'related_object_id',
        
        'related_object_name',
        
        'expiration_date',
        
        'action_url',
        
        'error_message',
        
    )
    
    search_fields = (
        
        'title',
        
        'message',
        
        'target_user_role',
        
        'target_farm_role',
        
        'notification_type',
        
        'status',
        
        'priority',
        
        'related_service_name',
        
        'related_object_name',
        
        'error_message',
        
    )
    

    
    list_filter = (
        
        'sent_at',
        
        'created_at',
        
        'is_read',
        
        'expiration_date',
        
    )
    

    
    autocomplete_fields = (
        
        'user',
        
        'farm',
        
    )
    
