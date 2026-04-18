import os
import csv
from datetime import datetime
from django.conf import settings

class DeletedRecordLogger:
    def __init__(self, service_name: str, base_dir: str = None):
        self.service_name = service_name.lower()
        self.base_dir = base_dir or os.path.join(settings.BASE_DIR, 'apps', 'core', 'deleted_logs')
        os.makedirs(self.base_dir, exist_ok=True)
        self.file_path = os.path.join(self.base_dir, f"{self.service_name}.csv")

    def log_deleted(self, data: dict, deleted_by: str = "unknown"):
        if not data:
            return

        # Ghi thêm metadata
        data["__deleted_at"] = datetime.now().isoformat()
        data["__deleted_by"] = deleted_by

        fieldnames = list(data.keys())

        write_header = not os.path.exists(self.file_path)

        with open(self.file_path, mode="a", newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)

            if write_header:
                writer.writeheader()

            writer.writerow(data)
