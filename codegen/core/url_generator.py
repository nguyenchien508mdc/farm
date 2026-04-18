import os
from codegen.utils.template_utils import render_template, write_file

def generate_urls_py(base_dir, config):
    """
    Sinh file urls.py cho app từ template.
    """
    print(f"🛠  Generating urls.py for app '{base_dir}'...")

    app_name = os.path.basename(base_dir)
    file_path = os.path.join(base_dir, 'urls.py')

    context = {
        "app_name": app_name,
        "urls": config.get("urls", [])
    }

    content = render_template("urls.py.j2", context)
    write_file(file_path, content)

    print(f"✅ Created: {file_path}")
