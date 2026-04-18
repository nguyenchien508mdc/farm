from rest_framework.permissions import BasePermission

class RoleBasedPermission(BasePermission):
    """
    Phân quyền dựa trên role và action của ViewSet.
    Roles: admin, staff, customer
    Actions: list, retrieve, create, update, partial_update, destroy, export, approve
    """

    role_permissions = {
        'admin': {'list', 'retrieve', 'create', 'update', 'partial_update', 'destroy', 'export', 'import_file', 'approve', 'reject', 'send_notification', 'check_all_warnings'},
        'staff': {'list', 'retrieve', 'create', 'update', 'partial_update', 'destroy', 'export', 'import_file', 'reject', 'send_notification', 'check_all_warnings'},  
        'customer': {'list', 'retrieve', 'update', 'partial_update'},  
    }

    def has_permission(self, request, view):
        role = getattr(request.user, 'role', None)
        action = getattr(view, 'action', None)
        
        # Các action đặc biệt cho phép riêng
        if action in ['me', 'free_users', 'table_info'] and request.user.is_authenticated:
            return True

        if not role:
            return False
        
        allowed_actions = self.role_permissions.get(role, set())
        
        # Quy định quyền riêng cho approve và reject
        if action == 'approve':
            return role in ['admin', 'staff']
        if action == 'reject':
            return role in ['admin', 'staff']
        
        return action in allowed_actions

    def has_object_permission(self, request, view, obj):
        role = getattr(request.user, 'role', None)

        if role == 'customer':
            # Cho phép thao tác nếu obj thuộc về user
            if hasattr(obj, 'user_id'):
                return obj.user_id == request.user.id
            if hasattr(obj, 'owner_id'):
                return obj.owner_id == request.user.id
            # Nếu không có thuộc tính nào để xác định chủ sở hữu, deny quyền
            return False

        # Admin và staff mặc định được thao tác trên tất cả object
        return True
