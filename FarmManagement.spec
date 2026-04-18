# -*- mode: python ; coding: utf-8 -*-
from PyInstaller.utils.hooks import collect_all

datas = [('requirements.txt', '.'), ('D:\\farms\\common_static', 'common_static'), ('D:\\farms\\static', 'static'), ('D:\\farms\\templates', 'templates'), ('D:\\farms\\media', 'media'), ('D:\\farms\\apps\\analytics\\static', 'apps/analytics/static'), ('D:\\farms\\apps\\approval\\static', 'apps/approval/static'), ('D:\\farms\\apps\\core\\static', 'apps/core/static'), ('D:\\farms\\apps\\crop\\static', 'apps/crop/static'), ('D:\\farms\\apps\\farm\\static', 'apps/farm/static'), ('D:\\farms\\apps\\field_monitoring\\static', 'apps/field_monitoring/static'), ('D:\\farms\\apps\\harvest\\static', 'apps/harvest/static'), ('D:\\farms\\apps\\inventory\\static', 'apps/inventory/static'), ('D:\\farms\\apps\\livestock\\static', 'apps/livestock/static'), ('D:\\farms\\apps\\notification\\static', 'apps/notification/static'), ('D:\\farms\\apps\\operations\\static', 'apps/operations/static'), ('D:\\farms\\apps\\sales\\static', 'apps/sales/static'), ('D:\\farms\\apps\\analytics\\static', 'apps\\analytics\\static'), ('D:\\farms\\apps\\approval\\static', 'apps\\approval\\static'), ('D:\\farms\\apps\\core\\static', 'apps\\core\\static'), ('D:\\farms\\apps\\crop\\static', 'apps\\crop\\static'), ('D:\\farms\\apps\\farm\\static', 'apps\\farm\\static'), ('D:\\farms\\apps\\field_monitoring\\static', 'apps\\field_monitoring\\static'), ('D:\\farms\\apps\\harvest\\static', 'apps\\harvest\\static'), ('D:\\farms\\apps\\inventory\\static', 'apps\\inventory\\static'), ('D:\\farms\\apps\\livestock\\static', 'apps\\livestock\\static'), ('D:\\farms\\apps\\notification\\static', 'apps\\notification\\static'), ('D:\\farms\\apps\\operations\\static', 'apps\\operations\\static'), ('D:\\farms\\apps\\sales\\static', 'apps\\sales\\static'), ('D:\\farms\\codegen\\templates', 'codegen\\templates'), ('D:\\farms\\codegen\\templates\\static', 'codegen\\templates\\static'), ('db.sqlite3', '.')]
binaries = []
hiddenimports = ['rest_framework_simplejwt.state', 'Pygments', 'pyinstaller_hooks_contrib', 'frozenlist', 'djangorestframework_csv', 'autopep8', 'Jinja2', 'django_environ', 'pyflakes', 'djangorestframework_simplejwt', 'iniconfig', 'django_cors_headers', 'django_cleanup', 'flake8', 'exceptiongroup', 'babel', 'diff_match_patch', 'annotated_types', 'cloudinary', 'django_autoslug', 'django_filter', 'Unidecode', 'Faker', 'django_cloudinary_storage', 'tzdata', 'pytz', 'python_dateutil', 'zstandard', 'async_timeout', 'numpy', 'email_validator', 'py_moneyed', 'tablib', 'typing_inspection', 'typing_extensions', 'colorama', 'certifi', 'yarl', 'aiohappyeyeballs', 'charset_normalizer', 'attrs', 'pytest', 'multidict', 'idna', 'urllib3', 'django_grappelli', 'et_xmlfile', 'sqlparse', 'pefile', 'tomli', 'Nuitka', 'aiohttp', 'ordered_set', 'pytest_django', 'jinja2', 'packaging', 'mccabe', 'aiosignal', 'six', 'python_dotenv', 'pycodestyle', 'aiosqlite', 'Pillow', 'pyyaml', 'openpyxl', 'altgraph', 'pyinstaller', 'asgiref', 'drf_nested_routers', 'pandas', 'pydantic_core', 'PyJWT', 'django_json_widget', 'pywin32_ctypes', 'PyYAML', 'pluggy', 'MarkupSafe', 'pydantic', 'propcache', 'django_import_export', 'django_money', 'dnspython', 'requests', 'Django', 'djangorestframework', 'django.core', 'django.core.management', 'django.core.handlers', 'django.core.servers', 'django.contrib.auth', 'django.contrib.contenttypes', 'django.contrib.sessions', 'django.contrib.messages', 'django.contrib.staticfiles', 'django.contrib.admin', 'config', 'codegen', 'apps']
tmp_ret = collect_all('django')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('django_cleanup')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('Pillow')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('django_crispy_forms')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('crispy_bootstrap5')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('djangorestframework')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('drf_yasg')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('rest_framework_csv')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('django_cors_headers')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('whitenoise')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('asgiref')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('sqlparse')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('pytz')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('tzdata')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]
tmp_ret = collect_all('rest_framework_simplejwt')
datas += tmp_ret[0]; binaries += tmp_ret[1]; hiddenimports += tmp_ret[2]


a = Analysis(
    ['manage.py'],
    pathex=[],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='FarmManagement',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=True,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name='FarmManagement',
)
