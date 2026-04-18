from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_supplier_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.inventory.repositories.supplier.mongo import MongoSupplierRepository
        return MongoSupplierRepository()
    elif db_type == "sqlite":
        from apps.inventory.repositories.supplier.sqlite import SqliteSupplierRepository
        return SqliteSupplierRepository()
    else:
        from apps.inventory.repositories.supplier.postgres import PostgresSupplierRepository
        return PostgresSupplierRepository()