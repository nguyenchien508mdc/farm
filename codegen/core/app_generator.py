import os
# Import các generator chính
from codegen.core import (
    model_generator,
    url_generator,
    admin_generator,
    apps_generator,
    static_generator,
    service_generator,
    api_generator,
    repositories_generator,
)

def generate_app(app_name, config):
    print(f"⚙️  Generating app '{app_name}'...")

    # Tạo thư mục app trong apps/
    base_dir = os.path.join("apps", app_name)

    if not os.path.exists(base_dir):
        os.makedirs(base_dir)
        with open(os.path.join(base_dir, '__init__.py'), 'w'):
            pass
        print(f"📁 Created app directory: {base_dir}")
    else:
        print(f"📁 App directory '{base_dir}' already exists.")

    # Gọi từng generator, truyền base_dir nếu cần
    model_generator.generate_models_py(base_dir, config)
    url_generator.generate_urls_py(base_dir, config)
    admin_generator.generate_admin_py(base_dir, config)
    apps_generator.generate_apps_py(base_dir)
    static_generator.generate_static_files(base_dir, config)
    service_generator.generate_service_files(base_dir, config)
    api_generator.generate_api(base_dir, config)
    repositories_generator.generate_repositories(base_dir, config)

    print(f"✅ Done generating app '{app_name}'")
