import re
import unicodedata
from datetime import datetime, date
from typing import Any, Dict, List, Optional, Tuple, Union
from abc import ABC
import asyncio
import os
import shutil
from django.core.files.storage import default_storage
from config.settings.base import local_storage
from django.utils.text import slugify
from asgiref.sync import sync_to_async
from django.conf import settings
from django.core.exceptions import ValidationError
from apps.core.utils.metadata import inject_metadata

from apps.core.utils.file_utils import delete_file

VIETNAM_PHONE_REGEX = re.compile(r'^(03|05|07|08|09)\d{8}$')
class BaseService(ABC):
    repository: Any # Repository instance for database operations
    boolean_fields: List[str] = []  # Các trường boolean cần xử lý
    file_fields: List[str] = [] # Các trường file cần xử lý
    date_fields: List[str] = [] # Các trường ngày tháng
    string_fields: List[str] = []  # Các trường chuỗi cần xử lý
    integer_fields: List[str] = []  # Các trường số nguyên
    float_fields: List[str] = []    # Các trường số thực
    email_fields: List[str] = []    # Các trường email
    url_fields: List[str] = []      # Các trường URL
    phone_fields: List[str] = []    # Các trường số điện thoại
    slug_fields: List[str] = []   # Các trường slug cần xử lý
    set_value_defaults: Dict[str, Any] = { } # Các trường cần gán giá trị mặc định
    soft_delete_fields: Optional[Dict[str, Any]] = None
    integer_constraints: Dict[str, Tuple[Optional[int], Optional[int]]] = {}
    float_constraints: Dict[str, Tuple[Optional[float], Optional[float]]] = {}
    string_length_constraints: Dict[str, int] = {}
    choice_fields: Dict[str, List[Any]] = {}
    upload_fields: List[Any] = []
    upload_folder: str = "media"


    def __init__(self, repository, current_user: Optional[Any] = None):
        self.repository = repository
        self.user = current_user

    def handle_file(self, data, files, max_file_size_mb=5):
        max_file_size = max_file_size_mb * 1024 * 1024

        for field_item in self.upload_fields:
            # Xác định field và sub_folder
            if isinstance(field_item, (list, tuple)) and len(field_item) == 2:
                field, sub_folder = field_item
            else:
                field, sub_folder = field_item, None

            uploaded_file = files.get(field)
            if uploaded_file:
                # Kiểm tra kích thước file
                if uploaded_file.size > max_file_size:
                    raise ValueError(f"File '{uploaded_file.name}' vượt quá giới hạn {max_file_size_mb} MB")

                # Tạo tên file an toàn
                ext = os.path.splitext(uploaded_file.name)[1]
                timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
                filename = f"{field}_{timestamp}{ext}"
                safe_filename = slugify(os.path.splitext(filename)[0]) + ext

                # Tạo đường dẫn lưu
                if sub_folder:
                    save_path = os.path.join(self.upload_folder, sub_folder, safe_filename)
                else:
                    save_path = os.path.join(self.upload_folder, safe_filename)

                # Chọn storage theo loại file
                content_type = uploaded_file.content_type
                if content_type.startswith("image/") or content_type.startswith("video/"):
                    storage = default_storage  # Cloudinary
                else:
                    storage = local_storage    # Local

                # Lưu file
                saved_path = storage.save(save_path, uploaded_file)
                data[field] = saved_path

        return data

    def set_fields_with_default(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Kết hợp việc gán giá trị mặc định cho các trường không có trong data
        và gán lại các giá trị cho các trường có sẵn.
        """
        for field, default_value in self.set_value_defaults.items():
            # Gán giá trị mặc định cho trường thiếu
            if field not in data:
                data[field] = default_value
            else:
                # Nếu trường có trong data, kiểm tra nếu nó là None thì gán giá trị mặc định
                data[field] = self.set_value_defaults_for_field(field, data[field])
        return data
    
    def set_value_defaults_for_field(self, field: str, value: Any) -> Any:
        if value is None and field in self.set_value_defaults:
            return self.set_value_defaults[field]
        return value
    
    def inject_metadata_to_data(self, data: Dict[str, Any], is_update: bool = False) -> Dict[str, Any]:
        if self.user:
            return inject_metadata(data, self.user.id, is_update=is_update)
        if "id" not in data:
            data["created_at"] = datetime.now().date()
        return data
    
    def enrich_media_urls(self, data: Union[dict, list], fields: List[str] = None) -> Union[dict, list]:
        if not fields:
            return data

        from apps.core.utils.media_utils import add_media_urls_to_dict

        # Tổ chức lại fields theo "gốc"
        nested_map = {}
        for f in fields:
            parts = f.split(".")
            if len(parts) == 1:
                nested_map.setdefault("__root__", []).append(parts[0])
            elif len(parts) == 2:
                parent, child = parts
                nested_map.setdefault(parent, []).append(child)
            # Nếu cần hỗ trợ sâu hơn nữa, có thể mở rộng đệ quy thêm

        def enrich_object(obj):
            if not isinstance(obj, dict):
                return obj

            # Apply cho root level
            if "__root__" in nested_map:
                obj = add_media_urls_to_dict(obj, nested_map["__root__"])

            # Apply cho các trường con
            for parent_key, child_fields in nested_map.items():
                if parent_key == "__root__":
                    continue
                sub_obj = obj.get(parent_key)
                if isinstance(sub_obj, dict):
                    obj[parent_key] = add_media_urls_to_dict(sub_obj, child_fields)
                elif isinstance(sub_obj, list):
                    obj[parent_key] = [add_media_urls_to_dict(item, child_fields) for item in sub_obj if isinstance(item, dict)]

            return obj

        if isinstance(data, list):
            return [enrich_object(item) for item in data]
        elif isinstance(data, dict):
            return enrich_object(data)
        else:
            return data

    def create_slug_from_name(self, name: str) -> str:
        if not name:
            return ""
        
        # Chuẩn hóa unicode
        name = unicodedata.normalize('NFD', name)
        # Loại bỏ các dấu
        name = name.encode('ascii', 'ignore').decode('utf-8')
        
        # Chuyển thành chữ thường và loại bỏ khoảng trắng đầu cuối
        name = name.lower().strip()
        # Thay thế các ký tự không hợp lệ bằng dấu gạch ngang
        name = re.sub(r'[^a-z0-9\s-]', '', name)
        # Thay thế khoảng trắng và dấu gạch ngang liên tiếp thành một dấu gạch ngang duy nhất
        name = re.sub(r'[\s-]+', '-', name)
        # Loại bỏ dấu gạch ngang ở đầu và cuối
        return name.strip('-')

    def _parse_date(self, value):
        if isinstance(value, str):
            for fmt in ("%Y-%m-%d", "%d/%m/%Y"):
                try:
                    return datetime.strptime(value, fmt).date()
                except ValueError:
                    continue
            return None  # hoặc raise lỗi tùy bạn
        elif isinstance(value, datetime):
            return value.date()
        elif isinstance(value, date):
            return value
        else:
            return None

    async def _cleanup_old_files_if_changed(self, old_data: Dict[str, Any], new_data: Dict[str, Any]):
        for field in self.file_fields:
            old_file = old_data.get(field)
            new_file = new_data.get(field)
            if old_file and new_file and old_file != new_file:
                await delete_file(old_file)
                new_data[field] = new_file

    async def _cleanup_old_files(self, data: Dict[str, Any]):
        for field in self.file_fields:
            file_path = data.get(field)
            if file_path:
                await delete_file(file_path)
                data[field] = None

    async def normalize_fields(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Hàm xử lý chung cho tất cả các kiểu dữ liệu.
        Chạy qua các trường dữ liệu và gọi các hàm xử lý tương ứng.
        """
        tasks = []  # Danh sách các tác vụ async
        field_groups = {
            'boolean_fields': self.boolean_fields,
            'date_fields': self.date_fields,
            'string_fields': self.string_fields,
            'integer_fields': self.integer_fields,
            'float_fields': self.float_fields,
            'email_fields': self.email_fields,
            'url_fields': self.url_fields,
            'phone_fields': self.phone_fields,
            'slug_fields': self.slug_fields,
            'choice_fields': self.choice_fields,
        }

        for field_type, fields in field_groups.items():
            for field in fields:
                if field in data:
                    normalize_method = getattr(self, f'_normalize_{field_type}', None)
                    if normalize_method:
                        tasks.append(normalize_method(field, data))
                    else:
                        pass

        # Chờ tất cả các tác vụ đồng thời kết thúc
        await asyncio.gather(*tasks)
        return data

    async def _normalize_choice_fields(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        choices = self.choice_fields.get(field)

        if choices is None:
            return  # Không có cấu hình choice, bỏ qua

        if val not in choices:
            raise ValidationError({
                field: f"Giá trị '{val}' không hợp lệ. Vui lòng chọn một trong: {', '.join(map(str, choices))}"
            })
        
    async def _normalize_boolean_field(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        if isinstance(val, str):
            val = val.lower().strip()
            data[field] = val in ['true', '1', 'yes', 'on']
        elif isinstance(val, int):
            data[field] = val == 1
        elif isinstance(val, bool):
            pass  # Không cần làm gì thêm
        else:
            data[field] = False

    async def _normalize_date_fields(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        if isinstance(val, str):
            try:
                parsed_date = datetime.strptime(val, '%Y-%m-%d')
                data[field] = parsed_date.strftime('%d/%m/%Y')
            except ValueError:
                data[field] = None
        elif isinstance(val, datetime):
            pass  # Không cần làm gì thêm

    async def _normalize_integer_fields(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        try:
            val = int(val)
        except (ValueError, TypeError):
            raise ValidationError({field: f"Giá trị '{val}' không phải là số nguyên hợp lệ."})

        min_val, max_val = self.integer_constraints.get(field, (None, None))
        if min_val is not None and val < min_val:
            raise ValidationError({field: f"Giá trị phải lớn hơn hoặc bằng {min_val}"})
        if max_val is not None and val > max_val:
            raise ValidationError({field: f"Giá trị phải nhỏ hơn hoặc bằng {max_val}"})

        data[field] = val

    async def _normalize_float_fields(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        try:
            val = float(val)
        except (ValueError, TypeError):
            raise ValidationError({field: f"Giá trị '{val}' không phải là số thực hợp lệ."})

        min_val, max_val = self.float_constraints.get(field, (None, None))
        if min_val is not None and val < min_val:
            raise ValidationError({field: f"Giá trị phải lớn hơn hoặc bằng {min_val}"})
        if max_val is not None and val > max_val:
            raise ValidationError({field: f"Giá trị phải nhỏ hơn hoặc bằng {max_val}"})

        data[field] = val

    async def _normalize_email_fields(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        if isinstance(val, str):
            val = val.strip()
            if not re.match(r"^[^@]+@[^@]+\.[^@]+$", val):
                raise ValidationError({field: f"Email không hợp lệ: '{val}'"})
            data[field] = val
        else:
            raise ValidationError({field: "Trường này phải là chuỗi email hợp lệ."})

    async def _normalize_url_fields(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        if isinstance(val, str):
            if not re.match(r"^(http|https)://", val):
                data[field] = None

    async def _normalize_phone_fields(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        
        if not isinstance(val, str):
            raise ValidationError({field: "Số điện thoại phải là chuỗi số ký tự."})

        digits_only = re.sub(r'\D', '', val)  # Bỏ dấu cách, +84, gạch ngang, v.v.

        if digits_only.startswith('84') and len(digits_only) == 11:
            digits_only = '0' + digits_only[2:]

        if not VIETNAM_PHONE_REGEX.match(digits_only):
            raise ValidationError({
                field: f"Số điện thoại không hợp lệ: '{val}'. "
                    f"Vui lòng nhập đúng định dạng 10 chữ số bắt đầu bằng 03, 05, 07, 08 hoặc 09."
            })
        
        data[field] = digits_only

    async def _normalize_slug_fields(self, field: str, data: Dict[str, Any]):
        name_value = data.get(field)
        if isinstance(name_value, list):
            name_value = name_value[0] if len(name_value) > 0 else ''
        if isinstance(name_value, str) and name_value:
            slug = self.create_slug_from_name(name_value)
            data['slug'] = slug

    async def _normalize_string_fields(self, field: str, data: Dict[str, Any]):
        val = data.get(field)
        if isinstance(val, str):
            val = val.strip()
            max_length = self.string_length_constraints.get(field)
            if max_length and len(val) > max_length:
                raise ValidationError({field: f"Độ dài tối đa cho trường này là {max_length} ký tự."})
            data[field] = val

#CRUD Base Service

    async def list(self, filters: Optional[Dict[str, Any]] = None, page: int = 1, page_size: int = 10, order_by: str = "id") -> Tuple[List[Dict], int]:
        data = await self.repository.list(filters=filters, page=page, page_size=page_size, order_by=order_by)
        return data

    async def get(self, pk: int) -> Optional[Dict]:
        data = await self.repository.get(pk)
        if data and self.file_fields:
            data = self.enrich_media_urls(data, self.file_fields)
        return data

    async def create(self, data: Dict[str, Any], files = None) -> Dict:
        if getattr(self, "require_farm_id", False):
            farm_id = data.get("farm_id") or data.get("currentFarmId")
            if not farm_id:
                raise ValidationError("Trường 'farm_id' là bắt buộc.")
            data["farm_id"] = farm_id

        data = self.set_fields_with_default(data)
        data = await self.normalize_fields(data)

        for field, value in data.items():
            data[field] = self.set_value_defaults_for_field(field, value)

        if files:
            data = self.handle_file(data, files)

        data_with_meta = self.inject_metadata_to_data(data, is_update=False)

        return await self.repository.create(data_with_meta)

    async def update(self, pk: int, data: Dict[str, Any], files = None) -> Optional[Dict]:
        data = await self.normalize_fields(data)  

        if files:
            data = self.handle_file(data, files)
        
        data_with_meta = self.inject_metadata_to_data(data, is_update=True)

        old_data = await self.repository.get(pk)
        asyncio.create_task(self._cleanup_old_files_if_changed(old_data, data_with_meta))

        updated = await self.repository.update(pk, data_with_meta)
        if updated and self.file_fields:
            updated = self.enrich_media_urls(updated, self.file_fields)

        return updated

    async def partial_update(self, pk: int, data: Dict[str, Any], files = None) -> Optional[Dict]:
        data = await self.normalize_fields(data) 
        
        if files:
            data = self.handle_file(data, files)

        data_with_meta = self.inject_metadata_to_data(data, is_update=True)

        old_data = await self.repository.get(pk)
        asyncio.create_task(self._cleanup_old_files_if_changed(old_data, data_with_meta))

        updated = await self.repository.partial_update(pk, data_with_meta)
        if updated and self.file_fields:
            updated = self.enrich_media_urls(updated, self.file_fields)

        return updated

    async def delete(self, pk: int) -> None:
        from apps.core.utils.deleted_logger import DeletedRecordLogger

        instance_data = await self.repository.get(pk)
        if not instance_data:
            return

        # Ghi log nếu không soft delete
        if not self.soft_delete_fields:
            logger = DeletedRecordLogger(service_name=self.__class__.__name__.removesuffix("Service"))
            logger.log_deleted(instance_data, deleted_by=str(self.user.id) if self.user else "unknown")

        # Xoá file liên quan
        for field in self.file_fields:
            file_path = instance_data.get(field)
            if file_path:
                asyncio.create_task(delete_file(file_path))

        # Xoá bản ghi: mềm hoặc cứng
        if self.soft_delete_fields:
            await self.partial_update(pk, self.soft_delete_fields)
        else:
            await self.repository.delete(pk)

    # --- EXPORT ---
    async def export_data(self, filters: Optional[Dict[str, Any]] = None, 
                        page: Optional[int] = None, page_size: Optional[int] = None, 
                        order_by: str = "id") -> List[Dict[str, Any]]:
        """
        Xuất dữ liệu theo filter, có thể phân trang hoặc lấy tất cả.
        """
        if page and page_size:
            data, total = await self.repository.list(filters=filters, page=page, page_size=page_size, order_by=order_by)
            return data
        else:
            data = await self.repository.list(filters=filters, page=1, page_size=100000, order_by=order_by)
            return data

    async def export_csv(self, filters: Optional[Dict[str, Any]] = None) -> str:
        return await self.repository.export_csv(filters=filters)

    async def export_json(self, filters: Optional[Dict[str, Any]] = None) -> str:
        return await self.repository.export_json(filters=filters)
    
    async def export_excel(self, filters: Optional[Dict[str, Any]] = None) -> bytes:
        return await self.repository.export_excel(filters=filters)
    
    #--- IMPORT ---
    async def import_file(self, file_bytes: bytes, file_type: str):
        import io, json, csv
        import pandas as pd

        # Chuyển file thành list of dict
        if file_type == "json":
            data = json.loads(file_bytes.decode("utf-8"))
        elif file_type == "csv":
            data = list(csv.DictReader(io.StringIO(file_bytes.decode("utf-8-sig"))))
        elif file_type in ("xls", "xlsx"):
            df = pd.read_excel(io.BytesIO(file_bytes))
            data = df.to_dict(orient="records")
        else:
            raise ValueError("Unsupported file type")

        # Inject metadata nếu cần
        data_with_meta = [self.inject_metadata_to_data(d, is_update=False) for d in data]

        created_items = []
        for item in data_with_meta:
            record_id = item.get("id")
            if record_id:
                # Kiểm tra xem bản ghi có tồn tại không
                existing = await self.get(record_id)  # Giả sử bạn có method này
                if existing:
                    print(f"Record with id {record_id} already exists, skipping...")
                    continue  # hoặc có thể cập nhật nếu muốn
                else:
                    item.pop("id")  # Không muốn repository gắn id cũ
            # Tạo mới bản ghi
            created = await self.create(item)
            created_items.append(created)

        return created_items

    # --- CHECK - WARNING ---
    async def prepare_data_for_checking(self, data: Dict[str, Any], pk: int = None) -> Dict[str, Any]:
        if pk is not None:
            original = await self.get(pk) or {}
            data = {**original, **data}
        return data

    async def _check_warnings(self, data: Dict[str, Any], pk: int = None, send_notification: bool = True) -> bool:
        data = await self.prepare_data_for_checking(data, pk)
        
        # Base chưa có cảnh báo cụ thể, trả về False
        return False

    async def check_all_warnings(
        self,
        filters: Optional[Dict[str, Any]] = None,
        limit: int = 1000,
        order_by: str = "-id",
        send_notification: bool = False
    ):
        records = await self.repository.list_all(
            filters=filters,
            limit=limit,
            order_by=order_by
        )
        seen_ids = set()
        warning_records = []

        for record in records:
            pk = record.get("id")
            if pk in seen_ids:
                continue
            seen_ids.add(pk)

            row = await self.get(pk)

            has_warning = await self._check_warnings(row, pk=pk, send_notification=send_notification)

            if has_warning:
                warning_records.append(row)

        return warning_records

    async def get_table_info(self) -> Dict[str, Any]:
        return await self.repository.get_table_info()



    


    