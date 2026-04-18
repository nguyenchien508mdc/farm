import os
from codegen.utils.template_utils import render_template, write_file

def generate_apps_py(base_dir, verbose_name=None):
    """
    Sinh file apps.py cho app.
    base_dir là đường dẫn đến thư mục app, ví dụ: 'apps/crop'
    """
    app_name = os.path.basename(base_dir)
    print(f"🛠  Generating apps.py for app '{app_name}'...")

    file_path = os.path.join(base_dir, "apps.py")

    if not verbose_name:
        verbose_name = f"App {app_name.capitalize()}"

    context = {
        "app_name": app_name,
        "verbose_name": verbose_name,
    }

    content = render_template("apps.py.j2", context)
    write_file(file_path, content)

    print(f"✅ Created: {file_path}")
