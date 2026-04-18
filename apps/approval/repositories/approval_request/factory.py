from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_approval_request_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()

    if db_type == "mongo":
        from apps.approval.repositories.approval_request.mongo import MongoApprovalRequestRepository
        return MongoApprovalRequestRepository()

    elif db_type == "sqlite":
        from apps.approval.repositories.approval_request.sqlite import SqliteApprovalRequestRepository
        return SqliteApprovalRequestRepository()

    else:
        from apps.approval.repositories.approval_request.postgres import PostgresApprovalRequestRepository
        return PostgresApprovalRequestRepository()