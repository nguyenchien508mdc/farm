import uuid
import datetime
import uuid
from typing import Optional, List, Dict, Union, Tuple, Any
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class TokenType:
    RESET_PASSWORD = 'reset_password'
    CHANGE_PASSWORD = 'change_password'
    REFRESH_TOKEN = 'refresh_token'
    EMAIL_VERIFY = 'email_verify'
    MAGIC_LOGIN = 'magic_login'
    OTHER = 'other'

class SqliteUserRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "core_user"
    table_alias = "u"

    select_fields = [
        # User fields
        "u.id AS u__id",
        "u.username AS u__username",
        "u.email AS u__email",
        "u.phone_number AS u__phone_number",
        "u.address AS u__address",
        "u.first_name AS u__first_name",
        "u.last_name AS u__last_name",
        "u.role AS u__role",
        "u.is_active AS u__is_active",
        "u.is_online AS u__is_online",
        "u.date_joined AS u__date_joined",
        "u.last_login AS u__last_login",
        "u.date_of_birth AS u__date_of_birth",
        "u.is_verified AS u__is_verified",
        "u.profile_picture AS u__profile_picture",
        "u.is_staff AS u__is_staff",
        "u.is_superuser AS u__is_superuser",
        "u.password AS u__password",
        "u.current_farm_id AS u__current_farm_id",
        
        # Farm fields
        "f.id AS f__id",
        "f.name AS f__name",
        "f.location AS f__location",
        "f.area AS f__area",
        "f.is_active AS f__is_active",
        "f.created_at AS f__created_at",
        "f.updated_at AS f__updated_at",
        "f.description AS f__description",
        "f.logo AS f__logo",
        "f.established_date AS f__established_date",
        "f.farm_type AS f__farm_type",
        
        # Membership fields (for current user)
        "fm.id AS fm__id",
        "fm.role AS fm__role",
        "fm.joined_date AS fm__joined_date",
        "fm.is_active AS fm__is_active",
        "fm.can_approve AS fm__can_approve",
        
        # Membership fields (for all members in farm)
        "all_fm.id AS all_fm__id",
        "all_fm.role AS all_fm__role",
        "all_fm.joined_date AS all_fm__joined_date",
        "all_fm.is_active AS all_fm__is_active",
        "all_fm.can_approve AS all_fm__can_approve",
        
        # Member user fields
        "member_user.id AS member_user__id",
        "member_user.username AS member_user__username",
        "member_user.email AS member_user__email",
        "member_user.phone_number AS member_user__phone_number",
        "member_user.first_name AS member_user__first_name",
        "member_user.last_name AS member_user__last_name"
    ]

    joins = [
        # Join để lấy farm mà user hiện tại thuộc về
        {
            "type": "LEFT",
            "table": "farm_farmmembership",
            "alias": "fm",
            "on": "u.id = fm.user_id AND fm.is_active = True"
        },
        {
            "type": "LEFT",
            "table": "farm_farm",
            "alias": "f",
            "on": "fm.farm_id = f.id AND f.is_active = True"
        },
        
        # Join để lấy TẤT CẢ thành viên trong farm
        {
            "type": "LEFT",
            "table": "farm_farmmembership",
            "alias": "all_fm",
            "on": "f.id = all_fm.farm_id AND all_fm.is_active = True"
        },
        {
            "type": "LEFT",
            "table": "core_user",
            "alias": "member_user",
            "on": "all_fm.user_id = member_user.id AND member_user.is_active = True"
        }
    ]

    nested_fields = {
        "farms": {
            "table": "f",
            "fields": ["id", "name", "location", "area", "is_active", "created_at", "updated_at", "description", "logo", "established_date", "farm_type"],
            "is_list": True,
            "sub": {
                "members": {
                    "table": "member_user",
                    "fields": ["id", "username", "email", "phone_number", "first_name", "last_name"],
                    "is_list": True,
                    "sub": {
                        "membership": {
                            "table": "all_fm",
                            "fields": ["id", "role", "joined_date", "is_active", "can_approve"],
                            "is_list": False
                        }
                    }
                },
                "current_membership": {
                    "table": "fm",
                    "fields": ["id", "role", "joined_date", "is_active", "can_approve"],
                    "is_list": False
                }
            }
        }
    }

    async def create(self, data):
        if 'is_staff' not in data:
            data['is_staff'] = False
        if 'is_superuser' not in data:
            data['is_superuser'] = False
        if 'is_active' not in data:
            data['is_active'] = True
        if 'date_joined' not in data:
            data['date_joined'] = datetime.datetime.now().isoformat()
        if 'last_login' not in data:
            data['last_login'] = None
        if 'is_verified' not in data:
            data['is_verified'] = False
        return await super().create(data)
    
    async def get_by_id(self, user_id: Union[int, str]) -> Optional[Dict]:
        return await super().get(int(user_id))

    async def get_by_username(self, username: str) -> Optional[Dict]:
        return await super().get_one_by({'username': username})

    async def get_by_email(self, email: str) -> Optional[Dict]:
        return await super().get_one_by({'email': email})

    async def list(self, 
                    filters: Optional[Dict[str, Any]] = None,
                    page: int = 1,
                    page_size: int = 10,
                    order_by: Union[str, List[str]] = "u.id",
                    group_by: Optional[Union[str, List[str]]] = None,
                    having: Optional[str] = None,
                    limit: Optional[int] = None,
                    offset: Optional[int] = None,
                    distinct: bool = False,
                    nested: bool = True,
                   ) -> Tuple[List[Dict], int]:
        try:
            filters = filters or {}

            if 'search' in filters and '__multi__' not in filters:
                search_value = f"%{filters.pop('search')}%"
                filters['__multi__'] = [
                    ("u.username", search_value),
                    ("u.email", search_value),
                    ("u.phone_number", search_value),
                    ("u.address", search_value),
                ]

            return await super().list(filters, page, page_size, order_by, group_by= "u.id")
        except Exception as e:
            raise e
    
    async def count_users(self, active_only: bool = True) -> int:
        filters = {'is_active': True} if active_only else {}
        _, total = await self.list(filters=filters, limit=1)
        return total

    # async def list_free_users(self) -> List[Dict]:
    #     query = """
    #         SELECT u.* FROM core_user u
    #         LEFT JOIN farm_farmmembership fm ON u.id = fm.user_id
    #         WHERE fm.user_id IS NULL AND u.is_active = 1
    #     """
    #     async with self._get_connection() as conn:
    #         cursor = await conn.execute(query)
    #         return [dict(row) async for row in cursor]
    async def list_free_users(self, filters: Dict[str, Any], page: int, limit: int) -> List[Dict]:
        and_conditions = ["fm.user_id IS NULL", "u.is_active = 1"]
        or_conditions = []
        values = []

        search = filters.get("search", "").strip()
        multi = filters.get("__multi__", [])

        if search and multi:
            for field, _ in multi:
                or_conditions.append(f"u.{field} LIKE ?")
                values.append(f"%{search}%")

        if or_conditions:
            and_conditions.append("(" + " OR ".join(or_conditions) + ")")

        where_clause = " AND ".join(and_conditions)
        offset = (page - 1) * limit

        query = f"""
            SELECT u.*
            FROM core_user u
            LEFT JOIN farm_farmmembership fm ON u.id = fm.user_id
            WHERE {where_clause}
            ORDER BY u.id DESC
            LIMIT ? OFFSET ?
        """
        values.extend([limit, offset])

        async with self._get_connection() as conn:
            cursor = await conn.execute(query, values)
            rows = [dict(row) async for row in cursor]

        # Map dữ liệu đầu ra theo format yêu cầu
        return [
            {
                "id": row["id"],
                "username": row["username"],
                "email": row["email"],
                "fullName": f"{row.get('first_name', '')} {row.get('last_name', '')}".strip(),
                "phoneNumber": row["phone_number"],
                "profilePicture": row["profile_picture"],
                "role": row["role"],
                "dateJoined": row["date_joined"],
                "lastLogin": row["last_login"],
                "isActive": row["is_active"],
            }
            for row in rows
        ]


    async def save_token(self, user_id: int, token_type: str, token: Optional[str] = None,  expires_in_minutes: int = 60,) -> str:
        token = token or str(uuid.uuid4())
        expires_at = datetime.datetime.now() + datetime.timedelta(minutes=expires_in_minutes)    
        session_id = uuid.uuid4()

        async with self._get_connection() as conn:
            try:
                await conn.execute("BEGIN")

                # Xoá token cũ nếu cần (ví dụ cho loại `reset_password`, `email_verify`)
                await conn.execute(
                    "DELETE FROM core_token WHERE user_id = ? AND token_type = ?",
                    (user_id, token_type)
                )

                await conn.execute(
                    """
                    INSERT INTO core_token (user_id, token, token_type, expires_at, is_used, created_at, updated_at, session_id)
                    VALUES (?, ?, ?, ?, 0, ?, ?, ?)
                    """,
                    (
                        user_id,
                        token,
                        token_type,
                        expires_at.isoformat(),
                        datetime.datetime.now().isoformat(),
                        datetime.datetime.now().isoformat(),
                        str(session_id)
                    )
                )

                await conn.commit()
                return token
            except Exception:
                await conn.rollback()
                raise
    
    async def update_token(self, user_id: int, token_type: str, token: Optional[str] = None, expires_in_minutes: int = 60) -> bool:
        token = token or str(uuid.uuid4())
        expires_at = datetime.datetime.now() + datetime.timedelta(minutes=expires_in_minutes)
        now_iso = datetime.datetime.now().isoformat()

        async with self._get_connection() as conn:
            try:
                await conn.execute("BEGIN")

                result = await conn.execute(
                    """
                    UPDATE core_token
                    SET token = ?, expires_at = ?, is_used = 0, updated_at = ?
                    WHERE user_id = ? AND token_type = ?
                    """,
                    (token, expires_at.isoformat(), now_iso, user_id, token_type)
                )

                await conn.commit()

                # result.rowcount trả về số bản ghi bị ảnh hưởng
                return result.rowcount > 0

            except Exception:
                await conn.rollback()
                raise

    async def get_user_by_token(self, token: str, token_type: str) -> Optional[Dict]:
        query = """
            SELECT u.* FROM core_user u
            JOIN core_token t ON u.id = t.user_id
            WHERE t.token = ? AND t.token_type = ? AND t.expires_at > ? AND t.is_used = 0
        """
        now = datetime.datetime.now().isoformat()

        async with self._get_connection() as conn:
            cursor = await conn.execute(query, (token, token_type, now))
            row = await cursor.fetchone()
            return dict(row) if row else None

    async def change_password(self, user_id: int, new_password: str) -> bool:
        """Đổi mật khẩu với transaction"""
        async with self._get_connection() as conn:
            try:
                await conn.execute("BEGIN")
                await conn.execute(
                    "UPDATE core_user SET password = ? WHERE id = ?",
                    (new_password, user_id))
                await conn.commit()
                return True
            except Exception:
                await conn.rollback()
                return False
            
    async def update_last_login(self, user_id: int) -> None:
        await self.update(user_id, {
            'last_login': datetime.datetime.now().isoformat()
        })

    


