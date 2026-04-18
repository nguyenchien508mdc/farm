from typing import Optional, List, Dict, Any, Tuple, Union, Callable, Awaitable
from contextlib import asynccontextmanager
from datetime import datetime
import aiosqlite
from openpyxl import Workbook
import csv, json, io
from apps.core.utils.sql_query_builder import SQLQueryBuilder
import os
from django.conf import settings

DB_PATH = os.getenv("DB_NAME", os.path.join(settings.BASE_DIR, "db.sqlite3"))

def _nested_dict_from_flat(flat: dict, sep="__", id_prefix=None) -> dict:
    nested = {}
    for k, v in flat.items():
        parts = k.split(sep)
        d = nested
        for p in parts[:-1]:
            if p not in d or not isinstance(d[p], dict):
                d[p] = {}
            d = d[p]
        d[parts[-1]] = v

    if id_prefix and id_prefix in nested and 'id' in nested[id_prefix]:
        nested['id'] = nested[id_prefix]['id']

    return nested

def _group_nested_list(
    rows: List[Dict[str, Any]],
    nested_fields: Dict[str, Dict[str, Any]],
    main_alias: str = "main",
    main_key: str = "id",
) -> List[Dict[str, Any]]:
    """
    Groups flat rows into nested structure with full support for complex nested relationships.
    Preserves all nested records even when main IDs are duplicated.
    
    Args:
        rows: Flat rows from database query with joined tables
        nested_fields: Configuration of nested fields hierarchy
        main_alias: Prefix for main entity fields
        main_key: Primary key field of main entity
    
    Returns:
        List of fully nested dictionaries with all relationships preserved
    """
    # First pass: collect all main entities and their nested data
    main_entities: Dict[Any, Dict[str, Any]] = {}
    nested_data: Dict[Any, List[Dict[str, Any]]] = {}

    for row in rows:
        flat = dict(row)
        main_id = flat.get(f"{main_alias}__{main_key}")
        
        if main_id is None:
            continue

        # Initialize main entity if not exists
        if main_id not in main_entities:
            main_entities[main_id] = {
                k[len(main_alias) + 2:]: v 
                for k, v in flat.items() 
                if k.startswith(f"{main_alias}__")
            }
            # Initialize all nested fields
            for nf in nested_fields:
                is_list = nested_fields[nf].get("is_list", False)
                main_entities[main_id][nf] = [] if is_list else None

        # Collect all nested data without grouping yet
        if main_id not in nested_data:
            nested_data[main_id] = []
        nested_data[main_id].append(flat)

    # Second pass: process nested data for each main entity
    results = []
    for main_id, main_entity in main_entities.items():
        if main_id not in nested_data:
            results.append(main_entity)
            continue

        # Process each nested field configuration
        for nf, conf in nested_fields.items():
            alias = conf["table"]
            is_list = conf.get("is_list", False)
            sub_config = conf.get("sub", {})
            
            # Extract all unique nested items for this field
            nested_items = _extract_nested_items(
                rows=nested_data[main_id],
                alias=alias,
                fields=conf.get("fields", []),
                is_list=is_list,
                sub_config=sub_config
            )
            
            if is_list:
                main_entity[nf] = nested_items
            elif nested_items:
                main_entity[nf] = nested_items[0] if nested_items else None

        results.append(main_entity)

    return results

def _extract_nested_items(
    rows: List[Dict[str, Any]],
    alias: str,
    fields: List[str],
    is_list: bool,
    sub_config: Dict[str, Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """
    Extracts and groups nested items from flat rows for a specific nested field.
    Handles sub-fields recursively.
    """
    if "id" not in fields:
        fields = ["id"] + fields

    items_map: Dict[Any, Dict[str, Any]] = {}
    
    for row in rows:
        nested_id = row.get(f"{alias}__id")
        if nested_id is None:
            continue

        # Create or update the nested item
        if nested_id not in items_map:
            items_map[nested_id] = {
                f: row.get(f"{alias}__{f}") 
                for f in fields
            }
            
            # Initialize sub-fields
            for sub_key, sub_conf in sub_config.items():
                sub_is_list = sub_conf.get("is_list", False)
                items_map[nested_id][sub_key] = [] if sub_is_list else None

        current_item = items_map[nested_id]

        # Process sub-fields recursively
        for sub_key, sub_conf in sub_config.items():
            sub_alias = sub_conf["table"]
            sub_items = _extract_nested_items(
                rows=[row],  # Process only current row for sub-fields
                alias=sub_alias,
                fields=sub_conf.get("fields", []),
                is_list=sub_conf.get("is_list", False),
                sub_config=sub_conf.get("sub", {})
            )
            
            if sub_items:
                if sub_conf.get("is_list", False):
                    # For list fields, merge items while avoiding duplicates
                    existing = current_item[sub_key] or []
                    existing_ids = {item["id"] for item in existing if "id" in item}
                    for item in sub_items:
                        if item.get("id") not in existing_ids:
                            existing.append(item)
                    current_item[sub_key] = existing
                else:
                    # For object fields, take the first non-None value
                    if current_item[sub_key] is None:
                        current_item[sub_key] = sub_items[0]

    return list(items_map.values())

class BaseSqliteRepository:
    table_name: str
    table_alias: Optional[str] = None
    db_path: str
    select_fields: Union[str, List[str]] = "*"
    joins: List[Dict[str, str]] = []
    nested_fields: Dict[str, Dict[str, Any]] = {}

    MAX_IDS_PER_QUERY = 500

    def __init__(self, db_path: Optional[str] = None, table_name: Optional[str] = None, table_alias: Optional[str] = None):
        if db_path:
            self.db_path = db_path
        else:
            self.db_path = DB_PATH
        if table_name:
            self.table_name = table_name
        if table_alias:
            self.table_alias = table_alias
        assert hasattr(self, "table_name"), "table_name must be set"

    @asynccontextmanager
    async def _get_connection(self):
        conn = await aiosqlite.connect(self.db_path)
        await conn.execute("PRAGMA foreign_keys = ON")
        conn.row_factory = aiosqlite.Row
        try:
            yield conn
        finally:
            await conn.close()

    # ----------------------------------
    # Hooks (có thể override ở subclass)
    # ----------------------------------
    async def pre_create(self, data: Dict[str, Any]) -> Dict[str, Any]:
        return data

    async def post_create(self, result: Dict[str, Any]) -> Dict[str, Any]:
        return result

    def _normalize_order_by(self, order_by: Union[str, List[str]]) -> str:
        if isinstance(order_by, str):
            fields = [order_by]
        else:
            fields = order_by

        normalized_fields = []
        for field in fields:
            direction = "ASC"
            if field.startswith("-"):
                direction = "DESC"
                field = field[1:]  # bỏ dấu '-'

            # Nếu trường đã có dấu '.' (alias.field), giữ nguyên
            if '.' in field:
                normalized_fields.append(f"{field} {direction}")
            else:
                normalized_fields.append(f"{self.table_alias}.{field} {direction}")

        return ", ".join(normalized_fields)

    # ----------------------------------
    # CRUD
    # ----------------------------------

    async def create(self, data: Dict[str, Any]) -> Dict:
        data = await self.pre_create(data)

        keys = ", ".join(data.keys())
        placeholders = ", ".join("?" for _ in data)
        values = tuple(data.values())
        now = datetime.now().isoformat()

        if 'created_at' not in data:
            keys += ", created_at"
            placeholders += ", ?"
            values += (now,)
        if 'updated_at' not in data:
            keys += ", updated_at"
            placeholders += ", ?"
            values += (now,)

        query = f"""
        INSERT INTO {self.table_name} ({keys}) VALUES ({placeholders})
        RETURNING *;
        """

        async with self._get_connection() as conn:
            cursor = await conn.execute(query, values)
            row = await cursor.fetchone()
            await conn.commit()
            return await self.post_create(dict(row))

    async def get(self, pk: int, nested: bool = True) -> Optional[Dict]:
        if pk is None:
            return None

        alias = self.table_alias or self.table_name
        filter_key = f"{alias}.id"

        if self.select_fields == "*" or self.select_fields == ["*"]:
            raise ValueError("select_fields must explicitly include table alias to avoid ambiguity.")

        builder = SQLQueryBuilder(
            table_name=self.table_name,
            select_fields=self.select_fields,
            joins=self.joins,
            filters={filter_key: pk},
            order_by=f"{alias}.id",
            limit=1,           # chỉ lấy 1 bản ghi
            page_size=None,
            distinct=False,
            table_alias=alias
        )

        # Với get, không dùng build() chung mà lấy câu query chi tiết dựa trên id duy nhất
        data_query, params = builder.build_detail_query(ids=[pk])

        if not data_query:
            return None

        async with self._get_connection() as conn:
            cursor = await conn.execute(data_query, params)
            rows = await cursor.fetchall()
            if not rows:
                return None

            if nested and hasattr(self, 'nested_fields') and self.nested_fields:
                grouped = _group_nested_list(rows, self.nested_fields, main_alias=alias)
                return grouped[0] if grouped else None
            elif nested:
                flat = dict(rows[0])
                return _nested_dict_from_flat(flat)
            else:
                return dict(rows[0])

    async def fetch_detail_by_ids_in_batches(
        self,
        ids: List[Any],
        build_query_func: Callable[[List[Any]], Tuple[str, List[Any]]],
        run_query_func: Callable[[str, List[Any]], Awaitable[List[Any]]]
    ) -> List[Any]:
        """
        Chia nhỏ danh sách ids để tránh vượt quá giới hạn tham số SQL.
        Gọi build_query_func và run_query_func theo từng batch.
        """
        results = []
        for i in range(0, len(ids), self.MAX_IDS_PER_QUERY):
            batch_ids = ids[i:i + self.MAX_IDS_PER_QUERY]
            query, params = build_query_func(batch_ids)
            if query:
                batch_result = await run_query_func(query, params)
                results.extend(batch_result)
        return results
    
    async def list(
        self,
        filters: Optional[Dict[str, Any]] = None,
        page: int = 1,
        page_size: int = 10,
        order_by: Union[str, List[str]] = "id",
        group_by: Optional[Union[str, List[str]]] = None,
        having: Optional[str] = None,
        limit: Optional[int] = None,
        offset: Optional[int] = None,
        distinct: bool = False,
        nested: bool = True,
    ) -> Tuple[List[Dict], int]:
        filters = filters or {}

        filters.pop('currentFarmId', None)

        # Tách các tham số đặc biệt từ filters (nếu có)
        page = int(filters.pop('page', page))
        page_size = int(filters.pop('page_size', page_size))
        order_by = filters.pop('order_by', order_by)
        group_by = filters.pop('group_by', group_by)
        having = filters.pop('having', having)
        limit = filters.pop('limit', limit)
        offset = filters.pop('offset', offset)
        distinct = filters.pop('distinct', distinct)
        nested = filters.pop('nested', nested)
        joins = filters.pop('joins', self.joins)

        # Convert chuỗi thành list nếu cần
        if isinstance(group_by, str):
            group_by = [g.strip() for g in group_by.split(',') if g.strip()]

        if isinstance(order_by, str):
            order_by = [o.strip() for o in order_by.split(',') if o.strip()]

        alias = self.table_alias or self.table_name

        builder = SQLQueryBuilder(
            table_name=self.table_name,
            select_fields=self.select_fields,
            joins=joins,
            filters=filters,
            order_by=self._normalize_order_by(order_by),
            page=page,
            page_size=page_size,
            group_by=group_by,
            having=having,
            limit=limit,
            offset=offset,
            distinct=distinct,
            table_alias=alias
        )

        async with self._get_connection() as conn:
            # 1. Lấy danh sách id phân trang từ bảng chính (không join)
            ids_query, ids_params = builder.build_ids_query()
            cursor = await conn.execute(ids_query, ids_params)
            id_rows = await cursor.fetchall()
            ids = [row[0] for row in id_rows]

            if not ids:
                # Không có bản ghi nào
                return [], 0

            # 2. Lấy tổng số bản ghi
            count_query, count_params = builder.build_count_query()
            cursor = await conn.execute(count_query, count_params)
            total = (await cursor.fetchone())["total"]

            # 3. Lấy dữ liệu chi tiết theo batch
            async def run_query(query, params):
                cur = await conn.execute(query, params)
                return [dict(row) async for row in cur]

            items_raw = await self.fetch_detail_by_ids_in_batches(ids, builder.build_detail_query, run_query)

        # Xử lý nested nếu có cấu hình nested_fields
        if nested and hasattr(self, 'nested_fields') and self.nested_fields:
            items = _group_nested_list(items_raw, self.nested_fields, main_alias=alias)
        elif nested:
            items = [_nested_dict_from_flat(item) for item in items_raw]
        else:
            items = items_raw

        return items, total


    async def update(self, pk: int, data: Dict[str, Any]) -> Optional[Dict]:
        if not data:
            return None

        fields = []
        params = []

        for k, v in data.items():
            fields.append(f"{k} = ?")
            params.append(v)

        fields.append("updated_at = ?")
        params.append(datetime.now().isoformat())
        params.append(pk)

        query = f"""
        UPDATE {self.table_name} SET {', '.join(fields)} WHERE id = ? RETURNING *;
        """

        async with self._get_connection() as conn:
            cursor = await conn.execute(query, params)
            row = await cursor.fetchone()
            await conn.commit()
            return dict(row) if row else None

    async def partial_update(self, pk: int, data: Dict[str, Any]) -> Optional[Dict]:
        if not data:
            return await self.get(pk)

        fields = []
        params = []

        for k, v in data.items():
            fields.append(f"{k} = ?")
            params.append(v)

        fields.append("updated_at = ?")
        params.append(datetime.now().isoformat())
        params.append(pk)

        query = f"""
        UPDATE {self.table_name} SET {', '.join(fields)} WHERE id = ? RETURNING *;
        """

        async with self._get_connection() as conn:
            cursor = await conn.execute(query, params)
            row = await cursor.fetchone()
            await conn.commit()
            return dict(row) if row else None

    async def delete(self, pk: int) -> None:
        query = f"DELETE FROM {self.table_name} WHERE id = ?;"
        async with self._get_connection() as conn:
            await conn.execute(query, (pk,))
            await conn.commit()

    # ----------------------------------
    # Utility
    # ----------------------------------

    async def get_one_by(self, filters: Dict[str, Any]) -> Optional[Dict]:
        builder = SQLQueryBuilder(
            table_name=self.table_name,
            select_fields=self.select_fields,
            joins=self.joins,
            order_by=self._normalize_order_by('id'),
            filters=filters,
            page=1,
            page_size=1,
            table_alias=self.table_alias
        )
        data_query, params = builder.build_query()

        async with self._get_connection() as conn:
            cursor = await conn.execute(data_query, params)  
            row = await cursor.fetchone()
            return _nested_dict_from_flat(dict(row), id_prefix=self.table_alias) if row else None

    async def list_all(
        self,
        filters: Optional[Dict[str, Any]] = None,
        order_by: Union[str, List[str]] = "id",
        limit: Optional[int] = None,
        offset: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        filters = filters or {}
        filters.pop('currentFarmId', None)

        alias = self.table_alias or self.table_name

        if isinstance(order_by, str):
            order_by = [o.strip() for o in order_by.split(",") if o.strip()]

        page_size = limit if limit is not None else 1000

        builder = SQLQueryBuilder(
            table_name=self.table_name,
            select_fields=[f"{alias}.*"],
            joins=[],  # Không join bảng phụ
            filters=filters,
            order_by=self._normalize_order_by(order_by),
            page=1,
            page_size=page_size,
            distinct=False,
            table_alias=alias,
            limit=limit,
            offset=offset,
        )

        sql, params = builder.build_query()

        async with self._get_connection() as conn:
            cursor = await conn.execute(sql, params)
            rows = await cursor.fetchall()

        return [dict(row) for row in rows]
    
    async def filter(
        self,
        filters: Optional[Dict[str, Any]] = None,
        order_by: Union[str, List[str]] = "id",
        limit: Optional[int] = None,
        offset: Optional[int] = None,
        distinct: bool = False,
        nested: bool = False,   # Thường không cần nested trong filter logic
    ) -> List[Dict]:
        results, _ = await self.list(
            filters=filters,
            order_by=order_by,
            limit=limit,
            offset=offset,
            distinct=distinct,
            nested=nested,
            page=1,
            page_size=9999  # hoặc limit nếu có
        )
        return results

    async def query(
        *,
        filters: Optional[Dict[str, Any]] = None,
        order_by: Union[str, List[str]] = "id",
        group_by: Optional[Union[str, List[str]]] = None,
        having: Optional[str] = None,
        limit: Optional[int] = None,
        offset: Optional[int] = None,
        distinct: bool = False,
        nested: bool = True,
        joins: Optional[List[Dict[str, str]]] = None,

        # Các tham số thay cho self
        table_name: str,
        select_fields: List[str],
        normalize_order_by: Callable[[List[str]], List[str]],
        get_connection: Callable[[], Any],  # async context manager
        joins_default: Optional[List[Dict[str, str]]] = None,
        table_alias: Optional[str] = None,
        nested_fields: Optional[List[str]] = None,
    ) -> List[Dict]:
        filters = filters or {}
        filters.pop('currentFarmId', None)

        joins = joins or joins_default
        alias = table_alias or table_name

        # Chuẩn hóa order_by, group_by nếu là str
        if isinstance(order_by, str):
            order_by = [o.strip() for o in order_by.split(',') if o.strip()]
        if isinstance(group_by, str):
            group_by = [g.strip() for g in group_by.split(',') if g.strip()]

        builder = SQLQueryBuilder(
            table_name=table_name,
            select_fields=select_fields,
            joins=joins,
            filters=filters,
            order_by=normalize_order_by(order_by),
            page=1,
            page_size=None,
            group_by=group_by,
            having=having,
            limit=limit,
            offset=offset,
            distinct=distinct,
            table_alias=alias
        )

        async with get_connection() as conn:
            detail_query, detail_params = builder.build_detail_query(ids=[])
            if not detail_query:
                sql, params = builder.build_query()
            else:
                sql, params = detail_query, detail_params

            cursor = await conn.execute(sql, params)
            rows = await cursor.fetchall()

        items_raw = [dict(row) for row in rows]

        if nested and nested_fields:
            items = _group_nested_list(items_raw, nested_fields, main_alias=alias)
        elif nested:
            items = [_nested_dict_from_flat(item) for item in items_raw]
        else:
            items = items_raw

        return items

    
    async def export_csv(
        self,
        filters: Optional[Dict[str, Any]] = None,
        nested: bool = False, 
        order_by: Union[str, List[str]] = "id",
    ) -> str:
        filters = filters or {}

        filters.pop('currentFarmId', None)

        alias = self.table_alias or self.table_name

        # Chuẩn hóa order_by
        if isinstance(order_by, str):
            order_by = [o.strip() for o in order_by.split(",") if o.strip()]

        builder = SQLQueryBuilder(
            table_name=self.table_name,
            select_fields=[f"{alias}.*"],
            joins=[],  # Không join bảng phụ để tránh nested data
            filters=filters,
            order_by=self._normalize_order_by(order_by),
            page=1,
            page_size=10000,  
            distinct=False,
            table_alias=alias,
        )

        # Lấy query và params, không dùng build_detail_query vì nó join bảng phụ
        sql, params = builder.build_query()

        async with self._get_connection() as conn:
            cursor = await conn.execute(sql, params)
            rows = await cursor.fetchall()

        items = [dict(row) for row in rows]

        if not items:
            return ""

        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=items[0].keys())
        writer.writeheader()
        writer.writerows(items)

        # return output.getvalue()
        csv_data = "\ufeff" + output.getvalue()
        return csv_data

    async def export_json(
        self,
        filters: Optional[Dict[str, Any]] = None,
        nested: bool = False,  
        order_by: Union[str, List[str]] = "id",
    ) -> str:
        filters = filters or {}

        filters.pop('currentFarmId', None)

        alias = self.table_alias or self.table_name

        # Chuẩn hóa order_by
        if isinstance(order_by, str):
            order_by = [o.strip() for o in order_by.split(",") if o.strip()]

        builder = SQLQueryBuilder(
            table_name=self.table_name,
            select_fields=[f"{alias}.*"],
            joins=[],  # Không join bảng phụ
            filters=filters,
            order_by=self._normalize_order_by(order_by),
            page=1,
            page_size=10000, 
            distinct=False,
            table_alias=alias,
        )

        sql, params = builder.build_query()

        async with self._get_connection() as conn:
            cursor = await conn.execute(sql, params)
            rows = await cursor.fetchall()

        items = [dict(row) for row in rows]

        return json.dumps(items, ensure_ascii=False, indent=2)
    
    async def export_excel(
        self,
        filters: Optional[Dict[str, Any]] = None,
        nested: bool = False,
        order_by: Union[str, List[str]] = "id",
    ) -> bytes:
        filters = filters or {}
        filters.pop("currentFarmId", None)
        alias = self.table_alias or self.table_name

        if isinstance(order_by, str):
            order_by = [o.strip() for o in order_by.split(",") if o.strip()]

        builder = SQLQueryBuilder(
            table_name=self.table_name,
            select_fields=[f"{alias}.*"],
            joins=[],
            filters=filters,
            order_by=self._normalize_order_by(order_by),
            page=1,
            page_size=10000,
            distinct=False,
            table_alias=alias,
        )

        sql, params = builder.build_query()

        async with self._get_connection() as conn:
            cursor = await conn.execute(sql, params)
            rows = await cursor.fetchall()

        items = [dict(row) for row in rows]

        if not items:
            return b""

        # Tạo file Excel
        wb = Workbook()
        ws = wb.active
        ws.title = "Export"

        headers = list(items[0].keys())
        ws.append(headers)

        for item in items:
            ws.append([item.get(h) for h in headers])

        output = io.BytesIO()
        wb.save(output)
        return output.getvalue()

    # async def import_data(self, items: List[Dict[str, Any]]) -> int:
    #     """
    #     Chỉ lo việc insert/update vào DB, không quan tâm file CSV/JSON/Excel.
    #     """
    #     if not items:
    #         return 0

    #     keys = list(items[0].keys())
    #     columns = ", ".join(keys)
    #     placeholders = ", ".join(f"${i+1}" for i in range(len(keys)))

    #     async with self._get_connection() as conn:
    #         async with conn.transaction():
    #             for item in items:
    #                 values = [item.get(k) for k in keys]
    #                 sql = f"""
    #                 INSERT INTO {self.table_name} ({columns})
    #                 VALUES ({placeholders})
    #                 ON CONFLICT (id) DO UPDATE SET
    #                 {', '.join(f"{k}=EXCLUDED.{k}" for k in keys if k != "id")}
    #                 """
    #                 await conn.execute(sql, *values)
    #     return len(items)
    
    async def get_table_info(self) -> Dict[str, Any]:
        """Return full metadata of the table: columns, PK, FK, unique..."""

        async with self._get_connection() as conn:
            cursor = await conn.cursor()

            # 1️⃣ PRAGMA table_info → column definitions
            await cursor.execute(f"PRAGMA table_info({self.table_name});")
            rows = await cursor.fetchall()

            columns = []
            for row in rows:
                columns.append({
                    "name": row["name"],
                    "type": row["type"],
                    "nullable": not bool(row["notnull"]),
                    "primary_key": bool(row["pk"]),
                    "default": row["dflt_value"],
                    "foreign_key": None,
                    "unique": False
                })

            # 2️⃣ PRAGMA foreign_key_list → foreign key metadata
            await cursor.execute(f"PRAGMA foreign_key_list({self.table_name});")
            fks = await cursor.fetchall()

            fk_map = {}
            for fk in fks:
                # (id, seq, table, from, to, on_update, on_delete, match)
                fk_map[fk["from"]] = {
                    "table": fk["table"],
                    "column": fk["to"]
                }

            for col in columns:
                if col["name"] in fk_map:
                    col["foreign_key"] = fk_map[col["name"]]

            # 3️⃣ PRAGMA index_list → find unique indexes
            await cursor.execute(f"PRAGMA index_list({self.table_name});")
            indexes = await cursor.fetchall()

            unique_cols = set()

            for idx in indexes:
                if idx["unique"]:
                    idx_name = idx["name"]

                    # table → index → index info
                    await cursor.execute(f"PRAGMA index_info('{idx_name}')")
                    idx_info = await cursor.fetchall()

                    for ic in idx_info:
                        unique_cols.add(ic["name"])

            for col in columns:
                col["unique"] = col["name"] in unique_cols

            return {
                "table": self.table_name,
                "columns": columns,
            }






