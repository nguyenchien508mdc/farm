# codegen/utils/field_utils.py

def normalize_fields(fields):
    def get_label(name):
        return name.replace('_', ' ').title()

    def map_field_type(field_type):
        mapping = {
            "CharField": "text",
            "TextField": "textarea",
            "DateTimeField": "datetime-local",
            "ForeignKey": "select",
            "BooleanField": "checkbox",
            "IntegerField": "number",
        }
        return mapping.get(field_type, "text")

    normalized = []
    for f in fields:
        label = f.get("label") or get_label(f["name"])
        field_type = map_field_type(f["type"])
        required = False
        options = None

        # Logic đơn giản xác định required
        if "auto_now_add" not in f.get("options", ""):
            if field_type in ["text", "textarea", "number"]:
                required = True

        # Với ForeignKey, thêm placeholder options rỗng
        if field_type == "select":
            options = []  # Bạn có thể cập nhật thêm khi gọi render

        normalized.append({
            "name": f["name"],
            "label": label,
            "type": field_type,
            "required": required,
            "options": options
        })
    return normalized


def get_model_fields(config, model_name):
    """
    Lấy danh sách fields của model_name từ config models
    """
    models = config.get("models", [])
    for model in models:
        if model.get("name") == model_name:
            return model.get("fields", [])
    return []
