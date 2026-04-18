import os
from codegen.utils.template_utils import render_template, write_file
from codegen.utils.field_utils import normalize_fields, get_model_fields

def generate_static_files(base_dir, config):
    """Sinh thư mục static/ và các file bên trong dựa vào config"""
    app_name = os.path.basename(base_dir)
    print(f"🛠  Generating static files for app '{app_name}'...")

    static_config = config.get("static")
    if not static_config:
        print("ℹ️  No static config provided.")
        return

    static_base = os.path.join(base_dir, "static", app_name)
    js_base = os.path.join(static_base, "js")
    css_base = os.path.join(static_base, "css")
    img_base = os.path.join(static_base, "img")

    # --- JS ---
    js_config = static_config.get("js", {})
    if js_config:
        os.makedirs(js_base, exist_ok=True)

        # module.js (entry point)
        module = js_config.get("module")
        if isinstance(module, dict):
            filename = module.get("name", "module.js")
            template = module.get("template")
            context = module.get("context", {})
            # Bổ sung context động từ config nếu cần
            if "app_name" not in context:
                context["app_name"] = app_name
            if "urls" not in context:
                context["urls"] = config.get("urls", [])

            if template:
                content = render_template(template, context)
            else:
                content = "// JS Module entry point\n"
            write_file(os.path.join(js_base, filename), content)
        elif isinstance(module, str):
            write_file(os.path.join(js_base, module), "// JS Module entry point\n")

        # js/api/
        api_files = js_config.get("api", [])
        if api_files:
            api_dir = os.path.join(js_base, "api")
            os.makedirs(api_dir, exist_ok=True)
            for file in api_files:
                file_path = os.path.join(api_dir, file["name"])
                template_name = file.get("template")
                if template_name:
                    content = render_template(template_name, file.get("context", {}))
                else:
                    content = file.get("content", "")
                write_file(file_path, content)

        # js/page/
        page_files = js_config.get("page", [])
        if page_files:
            page_dir = os.path.join(js_base, "page")
            os.makedirs(page_dir, exist_ok=True)
            for file in page_files:
                file_path = os.path.join(page_dir, file["name"])
                context = file.get("context", {})
                if "fields" not in context and "model_name" in context:
                    model_fields = get_model_fields(config, context["model_name"])
                    context["fields"] = normalize_fields(model_fields)
                template_name = file.get("template")
                if template_name:
                    content = render_template(template_name, context)
                else:
                    content = file.get("content", "")
                write_file(file_path, content)

    # --- CSS ---
    css_files = static_config.get("css", [])
    if css_files:
        os.makedirs(css_base, exist_ok=True)
        for file in css_files:
            path = os.path.join(css_base, file["name"])
            write_file(path, file.get("content", ""))

    # --- IMG ---
    img_files = static_config.get("img", [])
    if img_files:
        os.makedirs(img_base, exist_ok=True)
        for file in img_files:
            path = os.path.join(img_base, file["name"])
            write_file(path, file.get("content", ""))  # Future: handle file copy if needed

    print(f"✅ Created static structure under {static_base}")
