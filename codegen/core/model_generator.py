import os
from codegen.utils.template_utils import render_template, write_file

def generate_models_py(base_dir, config):
    """
    Sinh file models.py từ cấu hình YAML sử dụng Jinja2 template.
    """
    print(f"🛠  Generating models.py for app '{base_dir}'...")

    file_path = os.path.join(base_dir, 'models.py')

    context = {
        "models": config.get("models", [])
    }

    content = render_template("model.py.j2", context)
    write_file(file_path, content)

    print(f"✅ Created: {file_path}")
