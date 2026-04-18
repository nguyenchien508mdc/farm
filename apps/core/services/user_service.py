# apps/core/services/user_service.py

from typing import Optional, List, Dict, Any, Tuple, Union
from django.core.exceptions import ValidationError
from django.contrib.auth.hashers import make_password, check_password
from django.contrib.auth.password_validation import validate_password
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.urls import reverse
import uuid

from apps.core.services.base_service import BaseService
from apps.core.repositories.user.factory import get_user_repository

user_repo = get_user_repository()

class TokenType:
    RESET_PASSWORD = 'reset_password'
    CHANGE_PASSWORD = 'change_password'
    REFRESH_TOKEN = 'refresh_token'
    EMAIL_VERIFY = 'email_verify'
    MAGIC_LOGIN = 'magic_login'
    OTHER = 'other'

class UserService(BaseService):
    boolean_fields = ['is_active', 'is_staff', 'is_superuser']  
    file_fields = ['profile_picture']
    # soft_delete_fields = {'is_active': '0'}
    set_value_defaults = {'role':'customer'}
    choice_fields = {'role':['admin', 'staff', 'customer']}
    date_fields = ['date_of_birth']
    email_fields = ['email']
    phone_fields = ['phone_number']
    string_fields = ['username', 'first_name', 'last_name', 'email', 'address']
    string_length_constraints: Dict[str, int] = {
        'username': 50,    
        'first_name': 30,
        'last_name': 30,
        'email': 254,       
        'address': 500,   
    }
    
    upload_fields = ["profile_picture"]
    upload_folder = "user_profiles"

    def __init__(self, current_user):
        super().__init__(user_repo, current_user)
        self.current_user = current_user

    async def generate_password_reset_link(self, user: Dict, request) -> str:
        uidb64 = urlsafe_base64_encode(force_bytes(user["id"]))
        token = await self.repository.save_token(
            user_id=user["id"],
            token_type=TokenType.RESET_PASSWORD,
            expires_in_minutes=60
        )

        reset_url = request.build_absolute_uri(
            reverse("core:password_reset_confirm", kwargs={"uidb64": uidb64, "token": token})
        )
        return reset_url

    async def list(self, filters=None, page=1, page_size=10, order_by="id"):
        farm_id = filters.pop("farm_id", None)
        if farm_id:
            filters["current_farm_id"] = farm_id
        data, total = await super().list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return super().enrich_media_urls(data, fields=["profile_picture"]), total

    # async def list_free_users(self) -> List[Dict[str, Any]]:
    #     return await self.repository.list_free_users()

    async def list_free_users(self, filters: Dict[str, Any], page: int, limit: int) -> List[Dict]:
        return await self.repository.list_free_users(filters, page, limit)

    async def get_by_email(self, email):
        return await self.repository.get_by_email(email)
        
    async def create(self, data: Dict[str, Any], files=None, skip_membership=False) -> Dict[str, Any]:
        raw_password = data["password"]
        data["password"] = make_password(raw_password)
        farm_role = data.pop("farm_role", 'farmer')
        
        user = await super().create(data, files)

        farm_id = data.get("current_farm_id")
        if farm_id and not skip_membership:
            from apps.farm.services.membership_service import FarmMembershipService
            member_service = FarmMembershipService(current_user=self.current_user)
            await member_service.create({
                "user_id": user["id"],
                "farm_id": farm_id,
                "role": farm_role,
                "can_approve": "0",
                "is_active": "1",
            }, skip_user_update=True) 

        return user

    async def update(self, user_id: int, data: Dict[str, Any], files=None, skip_membership=False) -> Dict[str, Any]:
        existing_user = await self.get(user_id)
        if not existing_user:
            raise ValidationError("User không tồn tại")

        for field in self.file_fields:
            old_file = existing_user.get(field)
            new_file = data.get(field)
            if old_file and new_file and old_file != new_file:
                await super().delete_file(old_file)

        current_farm_id = existing_user.get("current_farm_id")

        farm_id = data.get("current_farm_id") is not None and data.get("current_farm_id") != current_farm_id
        if farm_id and not skip_membership:
            from apps.farm.services.membership_service import FarmMembershipService
            member_service = FarmMembershipService(current_user=self.current_user)
            members, total = await member_service.list({"user_id": user_id},1,1)
            
            if members:
                try:
                    await member_service.delete(members[0]["id"])
                except Exception:
                    pass
                
            farm_role = data.pop("farm_role", 'farmer')
            
            await member_service.create({
                "user_id": user_id,      
                "farm_id": farm_id,
                "role": farm_role,
                "can_approve": "0",
                "is_active": "1",
            }, skip_user_update=True) 

        return await super().update(user_id, data, files)
    
    async def partial_update(self, user_id: int, data: Dict[str, Any], files=None, skip_membership=False) -> Dict[str, Any]:
        existing_user = await self.get(user_id)
        if not existing_user:
            raise ValidationError("User không tồn tại")

        for field in self.file_fields:
            old_file = existing_user.get(field)
            new_file = data.get(field)
            if old_file and new_file and old_file != new_file:
                await super().delete_file(old_file)

        farm_id = data.get("current_farm_id")
        if farm_id and not skip_membership:
            from apps.farm.services.membership_service import FarmMembershipService
            member_service = FarmMembershipService(current_user=self.current_user)
            members, total = await member_service.list({"user_id": user_id},1,1)
            
            if members:
                try:
                    await member_service.delete(members[0]["id"])
                except Exception:
                    pass

            farm_role = data.pop("farm_role", 'farmer')
        
            await member_service.create({
                "user_id": user_id,      
                "farm_id": farm_id,
                "role": farm_role,
                "can_approve": "0",
                "is_active": "1",
            }, skip_user_update=True) 
            
        return await super().partial_update(user_id, data, files)
    
    async def change_password(self, user_id: int, old_password: str, new_password1: str, new_password2: str) -> bool:
        if new_password1 != new_password2:
            raise ValidationError("Mật khẩu mới không khớp")

        user = await self.repository.get_by_id(user_id)
        if not user:
            raise ValidationError("User không tồn tại")

        password_hash = user.get("password")
        if not check_password(old_password, password_hash):
            raise ValidationError("Mật khẩu cũ không đúng")
        
        if check_password(new_password1, password_hash):
             raise ValidationError("Mật khẩu mới phải khác mật khẩu cũ")

        validate_password(new_password1)
        hashed_password = make_password(new_password1)
        return await self.repository.change_password(user_id, hashed_password)

    async def initiate_password_reset(self, email: str) -> bool:
        return await self.repository.initiate_password_reset(email)

    async def confirm_password_reset(self, token: str, new_password: str) -> bool:
        user = await self.repository.get_user_by_token(token, TokenType.RESET_PASSWORD)
        if not user:
            return False  

        hashed_password = make_password(new_password)

        return await self.repository.change_password(user['id'], hashed_password)

