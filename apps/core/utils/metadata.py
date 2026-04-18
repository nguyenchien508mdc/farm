# apps/core/utils/metadata.py
import datetime


def inject_metadata(data: dict, user_id: int, is_update: bool = False) -> dict:

    vn_tz = datetime.timezone(datetime.timedelta(hours=7))
    now = datetime.datetime.now(vn_tz).replace(microsecond=0)

    if is_update:
        data["updated_by_id"] = user_id
        data["updated_at"] = now.isoformat()
    else:
        data["created_by_id"] = user_id
        data["created_at"] = now.isoformat()

    return data

