from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import django_content_type_view, user_views, auth_views, tokenViewSet, configurationViewSet
from apps.core.api import messaging

router = DefaultRouter()
router.register(r'users', user_views.UserViewSet, basename='user')
router.register(r'django_content_type', django_content_type_view.DjangoContentTypeAPIViewSet, basename='content_type')
router.register(r'tokens', tokenViewSet.TokenViewSet, basename='tokens')
router.register(r'configurations', configurationViewSet.ConfigurationAPIViewSet, basename='configurations')

urlpatterns = [
    path('token/', auth_views.CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', auth_views.CustomTokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', auth_views.logout_view, name='logout'),
    path('check_login_status/', auth_views.CheckLoginStatusView.as_view(), name='check_login_status'),

    path('messaging/send_email/', messaging.send_email_api, name='send_email_api'),
    path('messaging/send_telegram/', messaging.send_telegram_api, name='send_telegram_api'),

    path('', include(router.urls)),
]
