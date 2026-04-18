import sys
import os
import django
from django.conf import settings
from django.utils.timezone import now

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
sys.path.append(BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
os.environ.setdefault('ENVIRONMENT', 'dev')
django.setup()

import asyncio
from django.utils.timezone import now
from apps.core.services.user_service import UserService
from apps.farm.services.membership_service import FarmMembershipService
from apps.notification.utils.send_email import send_email
from apps.notification.utils.send_telegram import send_telegram_message

system_email = settings.EMAIL_HOST_USER

# Biến global lưu số lần retry (chỉ tồn tại trong runtime server)
retry_count_map = {}

MAX_RETRY = 3

RELATED_SERVICE_ROLE_MAP = {
    "Dashboard": ["manager", "assistant_manager"],
    "Report": ["manager", "field_supervisor"],
    "ScheduledReportRecipients": ["manager"],
    "ScheduledReport": ["manager", "assistant_manager"],
    "ApprovalRequest": ["manager"],
    "Base": [],
    "Configuration": ["manager"],
    "DjangoContentType": [],
    "Token": [],
    "User": ["manager", "assistant_manager"],
    "Crop": ["farmer", "field_supervisor"],
    "CropStage": ["farmer", "field_supervisor"],
    "CropType": ["manager"],
    "Document": ["manager", "assistant_manager"],
    "Farm": ["manager", "assistant_manager", "field_supervisor"],
    "FarmMembership": ["manager"],
    "FieldMonitoring": ["field_supervisor"],
    "Harvest": ["farmer", "field_supervisor"],
    "Category": ["manager"],
    "Item": ["manager", "sales"],
    "Storage": ["manager"],
    "Supplier": ["manager"],
    "Transaction": ["manager", "sales"],
    "AnimalType": ["manager"],
    "Animal": ["manager", "farmer"],
    "Breed": ["manager"],
    "Notification": ["manager"],
    "CareActivity": ["field_supervisor", "assistant_manager"],
    "CarePlan": ["manager", "assistant_manager"],
    "Taskattachment": ["manager"],
    "Taskcategory": ["manager"],
    "Taskreport": ["manager", "assistant_manager"],
    "Task": ["manager", "assistant_manager", "field_supervisor"],
    "Cart": ["sales"],
    "CartItem": ["sales"],
    "Order": ["sales", "manager"],
    "OrderItem": ["sales"],
    "Product": ["manager", "sales"],
    "ProductCategory": ["manager"],
    "ProductImage": ["manager"],
    "ProductReview": ["sales", "manager"],
    "Voucher": ["manager"],
    "VoucherCategories": ["manager"],
    "VoucherProducts": ["manager"],
    "VoucherUsage": ["manager"],
}

def get_field(notification: dict, field: str, alias: str = None):
    if alias:
        val = notification.get(f"{alias}__{field}")
        if val is not None:
            return val
    return notification.get(field)

async def get_users_to_notify(notification, user_id=None, alias="nnot"):
    user_service = UserService(current_user=None)
    farm_membership_service = FarmMembershipService(current_user=None)
    users_to_notify = []

    recipient_id = get_field(notification, "user_id", alias)
    target_user_role = get_field(notification, "target_user_role", alias)
    target_farm_id = get_field(notification, "farm_id", alias)
    target_farm_role = get_field(notification, "target_farm_role", alias)
    related_service_name = get_field(notification, "related_service_name", alias)

    if recipient_id:
        user = await user_service.get(recipient_id)
        if user:
            users_to_notify.append(user)

    elif target_user_role:
        users = await user_service.repository.filter(filters={"role": target_user_role})
        users_to_notify.extend(users)

    elif target_farm_id and target_farm_role:
        members = await farm_membership_service.repository.filter(
            filters={"farm_id": target_farm_id, "role": target_farm_role}
        )
        user_ids = [m["user_id"] for m in members if m.get("user_id")]
        if user_ids:
            users = await user_service.repository.filter(filters={"id__in": user_ids})
            users_to_notify.extend(users)

    elif user_id:
        user = await user_service.get(user_id)
        if user:
            users_to_notify.append(user)
            current_farm_id = user.get("current_farm_id")
            if current_farm_id and related_service_name:
                target_roles = RELATED_SERVICE_ROLE_MAP.get(related_service_name, [])
                if target_roles:
                    members = await farm_membership_service.repository.filter(
                        filters={"farm_id": current_farm_id, "role__in": target_roles}
                    )
                    user_ids = [m["user_id"] for m in members if m.get("user_id")]
                    if user_ids:
                        users = await user_service.repository.filter(filters={"id__in": user_ids})
                        users_to_notify.extend(users)

    # Always add admin users
    admin_users = await user_service.repository.filter(filters={"role": "admin"})
    users_to_notify.extend(admin_users)

    # Remove duplicates
    return list({u["id"]: u for u in users_to_notify if u}.values())

async def process_send_notification(notification, user_id=None, alias="nnot"):
    from apps.notification.services.notification_service import NotificationService

    notification_service = NotificationService(current_user=None)
    notification_id = get_field(notification, "id", alias)
    retry_count = retry_count_map.get(notification_id, 0)

    try:
        title = get_field(notification, "title", alias)
        message = get_field(notification, "message", alias)
        notification_type = get_field(notification, "notification_type", alias)

        users = await get_users_to_notify(notification, user_id=user_id, alias=alias)

        success_any = False
        for user in users:
            success = False
            email = user.get("email")
            telegram_chat_id = user.get("telegram_chat_id")
            role = user.get("role")

            if role == "admin":
                # success |= send_email(subject=title, message=message, recipient_list=[system_email])
                success |= send_telegram_message(message=title+"\n"+message)
            else:
                if notification_type in ["email", "both"] and email:
                    # success |= send_email(subject=title, message=message, recipient_list=[email])
                    pass
                if notification_type in ["telegram", "both"] and telegram_chat_id:
                    success |= send_telegram_message(message=title+"\n"+message, chat_id=telegram_chat_id)

            success_any |= success

        if success_any:
            retry_count_map.pop(notification_id, None)
            await notification_service.update(
                notification_id, {"status": "sent", "sent_at": now(), "error_message": ""}
            )
            recipient_id = get_field(notification, "user_id", alias)
            target_user_role = get_field(notification, "target_user_role", alias)
            target_farm_role = get_field(notification, "target_farm_role", alias)

            if not any([recipient_id, target_user_role, target_farm_role]):
                await notification_service.delete(notification_id)
        else:
            retry_count += 1
            retry_count_map[notification_id] = retry_count
            if retry_count >= MAX_RETRY:
                retry_count_map.pop(notification_id, None)
                await notification_service.update(
                    notification_id,
                    {
                        "status": "failed",
                        "sent_at": now(),
                        "error_message": "Không gửi được cho user nào sau nhiều lần thử."
                    }
                )
            else:
                await notification_service.update(
                    notification_id,
                    {
                        "status": "pending",
                        "error_message": f"Thử gửi lần {retry_count} không thành công"
                    }
                )
    except Exception as e:
        print(f"❌ Error sending notification {notification_id}: {e}")
        await notification_service.update(
            notification_id,
            {
                "status": "failed",
                "sent_at": now(),
                "error_message": str(e)
            }
        )
        retry_count_map.pop(notification_id, None)

async def send_pending_notifications(batch_size: int = 100, user_id: int = None):
    from apps.notification.services.notification_service import NotificationService

    notification_service = NotificationService(current_user=None)
    pending = await notification_service.repository.filter(
        filters={"status": "pending"},
        order_by="created_at",
        limit=batch_size,
    )

    for notification in pending:
        await process_send_notification(notification, user_id=user_id)

async def send_notification(notification: dict, user_id: int = None):
    await process_send_notification(notification, user_id=user_id)

if __name__ == "__main__":
    asyncio.run(send_pending_notifications())

