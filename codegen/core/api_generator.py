import os
from codegen.utils.template_utils import render_template, write_file

def generate_api(base_dir, config):
    """
    Sinh thư mục api và các file viewset + urls.py tương ứng với config.models
    """
    app_name = os.path.basename(base_dir)
    print(f"🛠  Generating API folder and viewsets for app '{app_name}'...")

    api_dir = os.path.join(base_dir, "api")
    os.makedirs(api_dir, exist_ok=True)
    write_file(os.path.join(api_dir, '__init__.py'), "")

    model_list = config.get('models', [])

    # Tạo từng file viewset cho mỗi model
    for model in model_list:
        model_name = model['name']
        file_name = f"{model_name.lower()}_viewset.py"
        file_path = os.path.join(api_dir, file_name)

        context = {
            "model_name": model_name,
            "app_name": app_name,
        }

        content = render_template("api/viewset.py.j2", context)
        write_file(file_path, content)
        print(f"✅ Created: {file_path}")

    # Tạo api/urls.py
    url_file_path = os.path.join(api_dir, 'urls.py')
    viewset_names = [model['name'] for model in model_list]

    urls_context = {
        "app_name": app_name,
        "viewsets": viewset_names,
    }

    content = render_template("api/urls.py.j2", urls_context)
    write_file(url_file_path, content)
    print(f"✅ Created: {url_file_path}")
