from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_crop_stage_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.crop.repositories.crop_stage.mongo import MongocropTypeRepository
        return MongocropTypeRepository()
    elif db_type == "sqlite":
        from apps.crop.repositories.crop_stage.sqlite import SqliteCropStageRepository
        return SqliteCropStageRepository()
    else:
        from apps.crop.repositories.crop_stage.postgres import PostgrescropTypeRepository
        return PostgrescropTypeRepository()
