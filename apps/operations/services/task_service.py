from apps.operations.repositories.task.factory import get_task_repository
from typing import Dict, List, Optional, Tuple, Any
from datetime import datetime, timedelta
from apps.core.services.base_service import BaseService
from apps.notification.utils.dispatcher import NotificationDispatcher

class TaskService(BaseService):
    choice_fields = {
        'status': ['pending', 'assigned', 'in_progress', 'completed', 'cancelled'],
        'priority': ['low', 'medium', 'high', 'urgent']
    }
    string_fields = ['title', 'area']
    string_length_constraints = {
        'title': 250, 
        'area': 100
    }
    date_fields = ['start_date', 'due_date', 'completed_date']
    
    def __init__(self, current_user):
        super().__init__(get_task_repository(), current_user)
        self.current_user = current_user  
        self.dispatcher = NotificationDispatcher(user=current_user, service_class=self.__class__)

        self.set_value_defaults = {
            'status': 'pending',
            'priority': 'medium',
            'assigned_by_id': self.current_user.id  
        }

    async def create(self, data: Dict[str, Any], files=None) -> Dict:
        result = await super().create(data, files)
        await self._check_warnings(result, pk=result.get("id"))
        return result

    async def update(self, pk: int, data: Dict[str, Any], files=None) -> Optional[Dict]:
        result = await super().update(pk, data, files)
        if result:
            await self._check_warnings(result, pk=pk)
        return result

    async def partial_update(self, pk: int, data: Dict[str, Any], files=None) -> Optional[Dict]:
        result = await super().partial_update(pk, data, files)
        if result:
            await self._check_warnings(result, pk=pk)
        return result

    async def delete(self, pk: int) -> None:
        return await super().delete(pk)

    async def get(self, pk: int) -> Optional[Dict]:
        return await super().get(pk)

    async def _check_warnings(self, data: Dict[str, Any], pk: int = None, send_notification: bool = True) -> bool:
        await super()._check_warnings(data, pk)
        
        has_warning = False

        """Cảnh báo công việc"""
        due_date = data.get("due_date")
        status = data.get("status")
        priority = data.get("priority")
        title = data.get("title")

        if due_date and status != "completed":
            due = self._parse_date(due_date)
            today = datetime.now().date()

            # 🚨 Task quá hạn
            if due and due < today:
                has_warning = True
                if send_notification:
                    await self.dispatcher.create_notification({
                        "title": "🚨 Task quá hạn",
                        "message": f"Task '{title}' đã quá hạn từ {due}",
                        "notification_type": "both",
                    })

            # 🚨 Task sắp đến hạn (2 ngày trước)
            elif due and due - timedelta(days=2) <= today:
                has_warning = True
                if send_notification:
                    await self.dispatcher.create_notification({
                        "title": "📋 Task sắp đến hạn",
                        "message": f"Task '{title}' sắp đến hạn: {due}",
                        "notification_type": "both",
                    })

        # 🚨 Task quan trọng chưa làm
        if priority == "high" and status == "pending":
            has_warning = True
            if send_notification:
                await self.dispatcher.create_notification({
                    "title": "⚠️ Task quan trọng",
                    "message": f"Task '{title}' có độ ưu tiên cao cần xử lý",
                    "notification_type": "both",
                })

        return has_warning

