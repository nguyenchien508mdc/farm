import os
from codegen.utils.template_utils import render_template, write_file

def generate_service_files(base_dir, config):
    """
    Sinh các file service.py cho từng model hoặc 1 file tổng, dựa vào cấu hình.
    """
    service_config = config.get("service")

    if not service_config or not service_config.get("enabled", False):
        print("ℹ️  Service generation not enabled.")
        return

    app_name = os.path.basename(base_dir.rstrip("/\\"))
    template_name = service_config.get("template", "service.py.j2")
    output_dir = service_config.get("output_dir", "services")
    per_model = service_config.get("per_model", True)

    service_path = os.path.join(base_dir, output_dir)
    os.makedirs(service_path, exist_ok=True)
    write_file(os.path.join(service_path, '__init__.py'), "")

    if per_model:
        for model in config.get("models", []):
            model_name = model["name"]
            file_name = f"{model_name.lower()}_service.py"
            file_path = os.path.join(service_path, file_name)

            content = render_template(template_name, {
                "model_name": model_name,
                "app_name": app_name,
            })
            write_file(file_path, content)
            print(f"✅ Created: {file_path}")
    else:
        file_path = os.path.join(service_path, "service.py")
        content = render_template(template_name, {
            "models": config.get("models", []),
            "app_name": app_name,
        })
        write_file(file_path, content)
        print(f"✅ Created: {file_path}")
