from django.core.management.base import BaseCommand
import yaml
from pydantic import ValidationError
from codegen.core import app_generator
from codegen.config_schema import AppConfig  # import schema Pydantic

class Command(BaseCommand):
    help = 'Generate Django app and code from config file'

    def add_arguments(self, parser):
        parser.add_argument('app_name', type=str)
        parser.add_argument('--config', type=str, help='Path to YAML/JSON config')

    def handle(self, *args, **options):
        config_path = options['config']
        try:
            with open(config_path, encoding='utf-8') as f:
                raw_config = yaml.safe_load(f)
            
            # Validate config bằng Pydantic schema
            config = AppConfig.parse_obj(raw_config)

        except FileNotFoundError:
            self.stderr.write(self.style.ERROR(f"Config file not found: {config_path}"))
            return
        except yaml.YAMLError as e:
            self.stderr.write(self.style.ERROR(f"YAML parsing error: {e}"))
            return
        except ValidationError as e:
            self.stderr.write(self.style.ERROR(f"Config validation error:\n{e}"))
            return

        # Nếu hợp lệ, gọi generate app
        app_generator.generate_app(options['app_name'], config.dict())
        self.stdout.write(self.style.SUCCESS(f'Generated app {options["app_name"]}'))
