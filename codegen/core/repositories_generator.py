import os
from codegen.utils.template_utils import render_template, write_file

REPO_TEMPLATE_FILES = [
    "base.py.j2",
    "mongo.py.j2",
    "postgres.py.j2",
    "sqlite.py.j2",
    "factory.py.j2",
]

def generate_repositories(base_dir, config):
    """
    Tạo thư mục repositories/ và tạo repo cho từng model theo các template.
    """
    app_name = os.path.basename(base_dir.rstrip("/\\"))
    print(f"🛠  Generating repositories for app '{app_name}'...")

    repo_root = os.path.join(base_dir, "repositories")
    os.makedirs(repo_root, exist_ok=True)
    write_file(os.path.join(repo_root, '__init__.py'), "")

    models = config.get('models', [])

    for model in models:
        model_name = model['name']
        model_var = model_name.lower()
        model_folder = os.path.join(repo_root, model_var)
        os.makedirs(model_folder, exist_ok=True)
        write_file(os.path.join(model_folder, '__init__.py'), "")

        context = {
            "model_name": model_name,
            "model_var": model_var,
            "app_name": app_name,
            "class_name": model_name,  # Nếu bạn dùng `{{ class_name }}` trong template
            "table_name": f"{app_name.lower()}_{model_var}",
            "table_alias": model_var[:3],  # ví dụ: "pos" cho Post
            "select_fields": f'["{model_var[:3]}.*"]'
        }

        for template_file in REPO_TEMPLATE_FILES:
            template_path = f"repositories/{template_file}"
            output_filename = template_file.replace(".j2", "")
            output_path = os.path.join(model_folder, output_filename)

            content = render_template(template_path, context)
            write_file(output_path, content)
            print(f"✅ Created: {output_path}")

    print(f"✅ All repositories generated in '{repo_root}'")
