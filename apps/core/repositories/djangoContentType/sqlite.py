import uuid
from apps.core.repositories.base_sqlite import BaseSqliteRepository
from apps.core.repositories.base_abstrac import BaseAbstrac

class SqliteDjangoContentTypeRepository(BaseSqliteRepository, BaseAbstrac):
    table_name = "django_content_type"
    table_alias = "dct"
    select_fields = ["dct.*"]
        

