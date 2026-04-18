import os
from codegen.utils.template_utils import render_template, write_file

def generate_admin_py(base_dir, config):
    """
    Sinh file admin.py cho app dựa trên các model trong config.
    base_dir là đường dẫn đến thư mục app, ví dụ: 'apps/crop'
    config: dict hoặc object chứa cấu hình app, có trường models
    """

    app_name = os.path.basename(base_dir)
    print(f"🛠  Generating admin.py for app '{app_name}'...")

    file_path = os.path.join(base_dir, "admin.py")

    models_raw = config.get("models", []) if isinstance(config, dict) else getattr(config, "models", [])
    models = []

    for m in models_raw:
        name = m.get("name") if isinstance(m, dict) else m.name
        fields = m.get("fields") if isinstance(m, dict) else m.fields

        list_display = []
        search_fields = []
        list_filter = []
        autocomplete_fields = []

        for f in fields:
            fname = f.get("name") if isinstance(f, dict) else f.name
            ftype = f.get("type") if isinstance(f, dict) else f.type

            # Thêm mọi field vào list_display trừ 'id'
            if fname != "id":
                list_display.append(fname)

            # Gợi ý lọc/tìm kiếm theo loại trường
            if ftype in ["CharField", "TextField", "EmailField"]:
                search_fields.append(fname)
            elif ftype in ["DateTimeField", "BooleanField", "IntegerField"]:
                list_filter.append(fname)
            elif ftype in ["ForeignKey", "OneToOneField"]:
                autocomplete_fields.append(fname)

        models.append({
            "name": name,
            "list_display": list_display,
            "search_fields": search_fields,
            "list_filter": list_filter,
            "autocomplete_fields": autocomplete_fields,
        })

    context = {
        "app_name": app_name,
        "models": models,
    }

    content = render_template("admin.py.j2", context)
    write_file(file_path, content)

    print(f"✅ Created: {file_path}")
