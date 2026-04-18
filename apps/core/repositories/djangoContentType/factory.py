# apps/core/repositories/user/factory.py

from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_django_content_type_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "postgres").strip().lower()
    if db_type == "mongo":
        from apps.core.repositories.djangoContentType.mongo import MongoDjangoContentTypeRepository
        return MongoDjangoContentTypeRepository()
    elif db_type == "sqlite":
        from apps.core.repositories.djangoContentType.sqlite import SqliteDjangoContentTypeRepository
        return SqliteDjangoContentTypeRepository()
    else:
        from apps.core.repositories.djangoContentType.postgres import PostgresDjangoContentTypeRepository
        return PostgresDjangoContentTypeRepository()
