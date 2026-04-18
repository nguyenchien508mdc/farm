from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_transaction_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.inventory.repositories.transaction.mongo import MongoTransactionRepository
        return MongoTransactionRepository()
    elif db_type == "sqlite":
        from apps.inventory.repositories.transaction.sqlite import SqliteTransactionRepository
        return SqliteTransactionRepository()
    else:
        from apps.inventory.repositories.transaction.postgres import PostgresTransactionRepository
        return PostgresTransactionRepository()