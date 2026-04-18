from datetime import timedelta
from django.utils.timezone import now
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from apps.core.models import Token
import uuid
import hashlib
from apps.core.utils.telegram import send_telegram_message

def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


class CustomTokenObtainPairView(TokenObtainPairView):
    def finalize_response(self, request, response, *args, **kwargs):
        access_token = response.data.get('access')
        refresh_token = response.data.get('refresh')

        final_response = super().finalize_response(request, response, *args, **kwargs)

        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            user = serializer.user
        except Exception:
            return final_response

        if refresh_token:
            # Lấy session_id từ cookie hoặc tạo mới
            session_id = request.COOKIES.get('session_id') or str(uuid.uuid4())
            user_agent = request.META.get('HTTP_USER_AGENT', '')
            ip_address = self.get_client_ip(request)
            expires_at = now() + timedelta(days=7)
            hashed_refresh_token = hash_token(refresh_token)

            # Xoá các token hết hạn để tránh dư thừa
            Token.objects.filter(user=user, expires_at__lt=now()).delete()

            # Tìm token tồn tại với session_id
            token_obj = Token.objects.filter(user=user, session_id=session_id, token_type='refresh').first()

            if token_obj:
                # Update token hiện có
                token_obj.token = hashed_refresh_token
                token_obj.expires_at = expires_at
                token_obj.is_used = False
                token_obj.user_agent = user_agent
                token_obj.ip_address = ip_address
                token_obj.save()
            else:
                # Tạo mới nếu chưa có
                Token.objects.create(
                    user=user,
                    token=hashed_refresh_token,
                    token_type='refresh',
                    expires_at=expires_at,
                    user_agent=user_agent,
                    ip_address=ip_address,
                    is_used=False,
                    session_id=session_id
                )

            # Gửi cookie refresh_token và session_id
            final_response.set_cookie(
                key='refresh_token',
                value=refresh_token,
                httponly=True,
                secure=not settings.DEBUG,
                samesite='Strict',
                max_age=7 * 24 * 60 * 60,
                path='/'
            )
            final_response.set_cookie(
                key='session_id',
                value=session_id,
                httponly=True,
                secure=not settings.DEBUG,
                samesite='Strict',
                max_age=7 * 24 * 60 * 60,
                path='/'
            )

        if access_token:
            final_response.set_cookie(
                key='access_token',
                value=access_token,
                httponly=True,
                secure=not settings.DEBUG,
                samesite='Lax',
                max_age=30 * 60,
                path='/'
            )

        return final_response

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        return x_forwarded_for.split(',')[0] if x_forwarded_for else request.META.get('REMOTE_ADDR')

class CustomTokenRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        refresh_token = request.COOKIES.get('refresh_token')
        session_id = request.COOKIES.get('session_id')

        if not refresh_token or not session_id:
            return Response({'detail': 'Thiếu refresh_token hoặc session_id'}, status=401)

        hashed_refresh_token = hash_token(refresh_token)

        try:
            token_obj = Token.objects.get(
                token=hashed_refresh_token,
                token_type='refresh',
                is_used=False,
                session_id=session_id,
            )
            if token_obj.expires_at < now():
                return Response({'detail': 'Refresh token đã hết hạn'}, status=403)
        except Token.DoesNotExist:
            return Response({'detail': 'Refresh token không hợp lệ hoặc đã bị thu hồi'}, status=403)

        serializer = self.get_serializer(data={'refresh': refresh_token})
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError:
            return Response({'detail': 'Refresh token không hợp lệ hoặc đã hết hạn'}, status=403)

        access_token = serializer.validated_data.get('access')
        response = Response({'detail': 'Refresh token thành công'})

        if access_token:
            response.set_cookie(
                key='access_token',
                value=access_token,
                httponly=True,
                secure=not settings.DEBUG,
                samesite='Lax',
                max_age=30 * 60,
                path='/',
            )

        return response


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    session_id = request.COOKIES.get('session_id')
    if session_id:
        Token.objects.filter(user=request.user, session_id=session_id).delete()

    response = Response({'detail': 'Đăng xuất thành công'})
    response.delete_cookie('access_token', path='/')
    response.delete_cookie('refresh_token', path='/')
    response.delete_cookie('session_id', path='/')
    return response


class CheckLoginStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"detail": "User is logged in."})
