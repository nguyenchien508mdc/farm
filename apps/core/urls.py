# apps/core/urls.py

from django.urls import path
from django.views.generic import TemplateView

app_name = 'core'

urlpatterns = [
    path('', TemplateView.as_view(template_name='blank_app.html'), name='home'),

    # Public layout (dành cho người chưa đăng nhập)
    path('login/', TemplateView.as_view(template_name='blank_public.html'), name='login'),
    path('register/', TemplateView.as_view(template_name='blank_public.html'), name='register'),
    path('password-reset/', TemplateView.as_view(template_name='blank_public.html'), name='password_reset'),
    path('password-reset-confirm/<uidb64>/<token>/', TemplateView.as_view(template_name='blank_public.html'), name='password_reset_confirm'),

    # App layout (dành cho người đã đăng nhập)
    path('users/', TemplateView.as_view(template_name='blank_app.html'), name='users'),
    path('profile/', TemplateView.as_view(template_name='blank_app.html'), name='profile'),
    path('profile-update/', TemplateView.as_view(template_name='blank_app.html'), name='profile_update'),
    path('password-change/', TemplateView.as_view(template_name='blank_app.html'), name='password_change'),

    path('configurations/', TemplateView.as_view(template_name='blank_app.html'), name='configurations'),
    path('tokens/', TemplateView.as_view(template_name='blank_app.html'), name='tokens'),
    path('api_managers/', TemplateView.as_view(template_name='blank_app.html'), name='api_managers'),
    path('warning/', TemplateView.as_view(template_name='blank_app.html'), name='farm-warning'),

    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='core-dashboard'),
    path('about/', TemplateView.as_view(template_name='blank_app.html'), name='core-about'),
    path('news/', TemplateView.as_view(template_name='blank_app.html'), name='core-news'),
    path('contact/', TemplateView.as_view(template_name='blank_app.html'), name='core-contact'),
    
    path('test/', TemplateView.as_view(template_name='blank_app.html'), name='test'),
]