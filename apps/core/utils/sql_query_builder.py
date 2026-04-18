from typing import List, Dict, Tuple, Any, Union, Optional, Callable

class SQLQueryBuilder:
    def __init__(
        self,
        table_name: str,
        select_fields: Union[str, List[str]] = "*",
        joins: Optional[List[Dict[str, str]]] = None,
        filters: Optional[Dict[str, Any]] = None,
        order_by: Union[str, List[str]] = "id",
        page: int = 1,
        page_size: int = 10,
        group_by: Optional[Union[str, List[str]]] = None,
        having: Optional[str] = None,
        limit: Optional[int] = None,
        offset: Optional[int] = None,
        distinct: bool = False,
        table_alias: Optional[str] = None,
    ):
        self.table_name = table_name
        if isinstance(select_fields, str):
            self.select_fields = select_fields
            self.field_map = { "__main__": table_alias or table_name }
        elif select_fields:
            self.select_fields = ", ".join(select_fields)
            self.field_map = self.build_field_alias_map_from_select_fields(select_fields, table_alias or table_name,)
        else:
            self.select_fields = "*"
            self.field_map = { "__main__": table_alias or table_name }

        self.joins = joins or []
        self.filters_full = filters or {}
        self.order_by = order_by
        self.page = page
        self.page_size = page_size
        self.group_by = group_by
        self.having = having
        self.limit = limit
        self.offset = offset
        self.distinct = distinct
        self.table_alias = table_alias
        self.main_alias = self.table_alias or self.table_name
        self.join_aliases = [j.get('alias', j['table']) for j in self.joins]
        self.filters_join = self._normalize_all_filters()

    def _auto_add_alias(self, field: str) -> str:
        if '.' in field:
            return field
        return f"{self.main_alias}.{field}"

    @staticmethod
    def build_field_alias_map_from_select_fields(select_fields: List[str], main_alias: str) -> Dict[str, str]:
        field_map = {}

        for field in select_fields:
            if " AS " not in field:
                continue
            raw_expr, _ = field.split(" AS ")
            raw_expr = raw_expr.strip()

            if '.' not in raw_expr:
                continue

            table_alias, column_name = raw_expr.split('.', 1)

            if column_name not in field_map:
                field_map[column_name] = table_alias
            else:
                if field_map[column_name] == main_alias:
                    continue
                if table_alias == main_alias:
                    field_map[column_name] = table_alias

        field_map["__main__"] = main_alias

        return field_map
    
    def parse_field_with_suffix(self, field: str) -> Tuple[str, Optional[str]]:
        """
        Phân tích field để tách phần tên trường thực và suffix (nếu có).
        Ví dụ: 'email__like' => ('email', '__like')
        """
        suffixes = [
            "__lt", "__gt", "__ne", "__like", "__in", "__isnull",
            "__notnull", "__between", "__in_subquery", "__raw"
        ]
        for suffix in suffixes:
            if field.endswith(suffix):
                return field[: -len(suffix)], suffix
        return field, None

    def _normalize_all_filters(self) -> Dict[str, Any]:
        """
        Trả về filters với key đã được chuẩn hóa thành alias.field.
        Không phân biệt main hay join, tất cả đều dùng alias rõ ràng.
        """
        normalized_filters = {}

        # print(f"[DEBUG] Raw filters: {self.filters_full}")

        for k, v in self.filters_full.items():
            # 🚨 SỬA: Bỏ qua giá trị None, rỗng, hoặc list rỗng
            if v is None or v == "":
                continue
                
            if k == "__multi__":
                if not isinstance(v, (list, tuple)):
                    raise ValueError("__multi__ filter expects a list of (field, value) tuples")

                # 🚨 SỬA QUAN TRỌNG: Lọc bỏ các item có giá trị rỗng
                normalized_multi = []
                for field, val in v:
                    # Bỏ qua nếu giá trị rỗng, None, hoặc chuỗi rỗng
                    if val is None or (isinstance(val, str) and val.strip() == ""):
                        continue
                        
                    if '.' in field:
                        # Đã có alias sẵn
                        normalized_multi.append((field, val))
                    else:
                        alias = self.field_map.get(field)
                        if not alias:
                            alias = self.field_map.get("__main__")
                        normalized_multi.append((f"{alias}.{field}", val))

                # 🚨 CHỈ thêm __multi__ nếu có ít nhất 1 item hợp lệ
                if normalized_multi:
                    normalized_filters["__multi__"] = normalized_multi
                continue

            if '.' in k:
                # Trường đã có alias
                normalized_filters[k] = v
            else:
                # Trường chưa có alias, tra alias từ field_map
                base_field, suffix = self.parse_field_with_suffix(k)
                alias = self.field_map.get(base_field) 
                if not alias:
                    alias = self.field_map.get("__main__")
                full_field = f"{alias}.{base_field}{suffix or ''}"
                normalized_filters[full_field] = v

        return normalized_filters

    def _build_joins(self) -> str:
        return "\n".join(
            f"{j.get('type', 'INNER').upper()} JOIN {j['table']} AS {j.get('alias', j['table'])} ON {j['on']}"
            for j in self.joins
        )

    def _build_filters(self) -> Tuple[str, List[Any]]:
        def build_condition(field: str, val: Any) -> Tuple[str, List[Any]]:
            # 🚨 SỬA: Bỏ qua giá trị rỗng ngay từ đầu
            if val is None or (isinstance(val, str) and val.strip() == ""):
                return "", []
            
            base_field, suffix = self.parse_field_with_suffix(field)

            if suffix == "__in" and isinstance(val, str):
                # Chuyển chuỗi thành danh sách bằng dấu phẩy
                val = val.split(',')
            
            # 🚨 SỬA: Nếu sau khi xử lý val trở thành rỗng, bỏ qua
            if not val and suffix != "__isnull" and suffix != "__notnull":
                return "", []

            # Xử lý prefix alias nếu chưa có
            if '.' not in base_field:
                base_field_full = f"{self.table_alias or self.table_name}.{base_field}"
            else:
                base_field_full = base_field

            # Các trường hợp suffix đặc biệt
            if suffix == "__raw" and isinstance(val, tuple):
                condition_str, raw_params = val
                return f"{base_field_full} {condition_str}", list(raw_params)

            if suffix == "__in_subquery" and isinstance(val, tuple):
                subquery, sub_params = val
                return f"{base_field_full} IN ({subquery})", list(sub_params)

            if suffix == "__in" and isinstance(val, (list, tuple)):
                if not val:
                    return "1=0", []
                placeholders = ", ".join(["?"] * len(val))
                return f"{base_field_full} IN ({placeholders})", list(val)

            if suffix == "__isnull":
                return f"{base_field_full} IS NULL", []

            if suffix == "__notnull":
                return f"{base_field_full} IS NOT NULL", []

            if suffix == "__between" and isinstance(val, (list, tuple)) and len(val) == 2:
                return f"{base_field_full} BETWEEN ? AND ?", list(val)

            ops_map = {
                "__lt": "<",
                "__gt": ">",
                "__ne": "!=",
                "__like": "LIKE"
            }
            if suffix in ops_map:
                return f"{base_field_full} {ops_map[suffix]} ?", [val]

            # Mặc định = so sánh bằng
            return f"{base_field_full} = ?", [val]

        conditions = []
        params = []
        filters = self.filters_join

        for field, val in filters.items():
            if val is None:
                continue

            if field == "__multi__":
                if not isinstance(val, (list, tuple)):
                    raise ValueError(f"__multi__ filter expects a list of (field, value) tuples")

                multi_conditions = []
                multi_params = []

                for item in val:
                    if not (isinstance(item, (list, tuple)) and len(item) == 2):
                        raise ValueError(f"Invalid __multi__ filter item: {item}")
                    f, v = item

                    base_field, suffix = self.parse_field_with_suffix(f)
                    # Thay vì kiểm tra suffix == "", kiểm tra suffix is None
                    if suffix is None and isinstance(v, str) and ('%' in v or '_' in v):
                        f = base_field + "__like"
                        suffix = "__like"  # có thể dùng nếu cần

                    cond_str, cond_params = build_condition(f, v)
                    multi_conditions.append(cond_str)
                    multi_params.extend(cond_params)

                if multi_conditions:
                    conditions.append(f"({' OR '.join(multi_conditions)})")
                    params.extend(multi_params)
                continue

            cond_str, cond_params = build_condition(field, val)
            conditions.append(cond_str)
            params.extend(cond_params)

        where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
        return where_clause, params

    def _build_group_by(self) -> str:
        if not self.group_by:
            return ""
        if isinstance(self.group_by, list):
            return "GROUP BY " + ", ".join(self.group_by)
        return f"GROUP BY {self.group_by}"

    def _build_having(self) -> str:
        return f"HAVING {self.having}" if self.having else ""

    def _build_order_by(self) -> str:
        if not self.order_by:
            return ""
        if isinstance(self.order_by, list):
            if not self.order_by:
                return ""
            return "ORDER BY " + ", ".join(self.order_by)
        return f"ORDER BY {self.order_by}"

    def build_ids_query(self) -> Tuple[str, List[Any]]:
        """
        Lấy danh sách id phân trang từ bảng chính SAU KHI áp dụng filter
        """
        from_clause = f"{self.table_name} AS {self.table_alias}" if self.table_alias else self.table_name
        joins_clause = self._build_joins()
        where_clause, where_params = self._build_filters()  # 🔥 Áp dụng filter

        limit_val = self.limit if self.limit is not None else self.page_size
        offset_val = self.offset if self.offset is not None else (self.page - 1) * self.page_size

        # Build base query với filter
        base_query = f"""
        SELECT DISTINCT {self.table_alias or self.table_name}.id
        FROM {from_clause}
        {joins_clause}
        {where_clause}
        ORDER BY {self.table_alias or self.table_name}.id
        """.strip()

        # Thêm limit/offset
        query = f"{base_query} LIMIT ? OFFSET ?;"
        params = where_params + [limit_val, offset_val]

        # print("[DEBUG] Final SQL build_ids_query (WITH filter):")
        # print(query)
        # print("[DEBUG] Params:", params)

        return query, params

    def build_detail_query(self, ids: List[Any]) -> Tuple[str, List[Any]]:
        """
        Truy vấn lấy dữ liệu chi tiết (bao gồm join nested) dựa trên danh sách id đã lấy
        """
        if not ids:
            return "", []

        where_clause, params = self._build_filters()
        order_clause = self._build_order_by()
        joins = self._build_joins()
        from_clause = f"{self.table_name} AS {self.table_alias}" if self.table_alias else self.table_name

        placeholders = ", ".join(["?"] * len(ids))
        id_field = f"{self.table_alias or self.table_name}.id"
        in_clause = f"{id_field} IN ({placeholders})"

        if where_clause:
            where_clause += f" AND {in_clause}"
        else:
            where_clause = f"WHERE {in_clause}"

        query = f"""
        SELECT {self.select_fields}
        FROM {from_clause}
        {joins}
        {where_clause}
        {order_clause};
        """.strip()
        # print("[DEBUG] Final SQL build_detail_query:")
        # print(query)
        # print("[DEBUG] Params:", params + ids)
        return query, params + ids

    def build_count_query(self) -> Tuple[str, List[Any]]:
        """
        Truy vấn đếm tổng số bản ghi SAU KHI áp dụng filter
        """
        from_clause = f"{self.table_name} AS {self.table_alias}" if self.table_alias else self.table_name
        joins_clause = self._build_joins()
        where_clause, params = self._build_filters()  # 🔥 QUAN TRỌNG: Áp dụng filter
        
        # Nếu có group_by, cần count(distinct) hoặc subquery
        if self.group_by:
            group_fields = ", ".join(self.group_by) if isinstance(self.group_by, list) else self.group_by
            query = f"""
            SELECT COUNT(*) as total
            FROM (
                SELECT {group_fields}
                FROM {from_clause}
                {joins_clause}
                {where_clause}
                GROUP BY {group_fields}
            ) as grouped;
            """.strip()
        else:
            query = f"""
            SELECT COUNT(*) as total
            FROM {from_clause}
            {joins_clause}
            {where_clause};
            """.strip()

        # print("[DEBUG] Final SQL count_query (WITH filter):")
        # print(query)
        # print("[DEBUG] Params:", params)

        return query, params

    def build_query(self) -> Tuple[str, List[Any]]:
        """
        Build full SQL query including select, from, joins, filters, group by, having,
        order by, limit, offset, distinct.
        """
        select_clause = "SELECT "
        if self.distinct:
            select_clause += "DISTINCT "
        select_clause += self.select_fields

        from_clause = f"FROM {self.table_name}"
        if self.table_alias:
            from_clause += f" AS {self.table_alias}"

        joins_clause = self._build_joins()
        where_clause, params = self._build_filters()
        group_by_clause = self._build_group_by()
        having_clause = self._build_having()
        order_by_clause = self._build_order_by()

        limit_val = self.limit
        offset_val = self.offset

        if limit_val is None:
            limit_val = self.page_size
        if offset_val is None:
            offset_val = (self.page - 1) * self.page_size

        limit_offset_clause = ""
        if limit_val is not None:
            limit_offset_clause += f" LIMIT {limit_val}"
        if offset_val is not None:
            limit_offset_clause += f" OFFSET {offset_val}"

        query = f"""
        {select_clause}
        {from_clause}
        {joins_clause}
        {where_clause}
        {group_by_clause}
        {having_clause}
        {order_by_clause}
        {limit_offset_clause}
        """.strip()

        # print("[DEBUG] Final SQL Query:")
        # print(query)
        # print("[DEBUG] Params:", params)
        return query, params
