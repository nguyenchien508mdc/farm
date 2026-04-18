from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError

class CookieJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        # print("🚀 Cookie từ request:", request.COOKIES)
        
        # Lấy access_token từ cookie
        access_token = request.COOKIES.get('access_token')
        
        # Nếu không có access_token trong cookie, trả về None
        if not access_token:
            print("⚠️ Không có access_token trong cookie => trả về None")
            return None

        try:
            # Kiểm tra và xác thực token
            validated_token = self.get_validated_token(access_token)
            return self.get_user(validated_token), validated_token
        
        except TokenError as e:
            print(f"❌ TokenError: {str(e)}")
            raise AuthenticationFailed('Token không hợp lệ hoặc đã hết hạn')
        
        except Exception as e:
            print(f"❌ Lỗi không xác định khi xác thực token: {str(e)}")
            raise AuthenticationFailed('Lỗi không xác định khi xác thực token')
