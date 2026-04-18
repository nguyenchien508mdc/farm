import os
from jinja2 import Environment, FileSystemLoader

# Thiết lập thư mục chứa template
template_env = Environment(
    loader=FileSystemLoader('codegen/templates'),
    autoescape=False
)

def render_template(template_name, context=None):
    context = context or {}

    # Chuyển template_name thành đường dẫn thực tế để kiểm tra file
    template_path = os.path.join('codegen', 'templates', *template_name.split('/'))
    print(f"Trying to load template from: {template_path}")
    if not os.path.exists(template_path):
        print(f"❌ Template file not found: {template_path}")
        return ""

    try:
        # Dùng template_name với dấu / để load template (theo chuẩn Jinja2)
        template = template_env.get_template(template_name)
        return template.render(**context)
    except Exception as e:
        print(f"⚠️  Template rendering failed: {template_name} — {e}")
        return ""
    
def write_file(path, content=""):
    """Ghi nội dung vào file, tạo thư mục nếu chưa có"""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)