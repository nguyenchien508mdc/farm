from typing import List, Optional, Dict, Any, Union
from pydantic import BaseModel, validator

class FieldConfig(BaseModel):
    name: str
    type: str
    options: Optional[str] = ""

    @validator('type')
    def check_type(cls, v):
        allowed_types = {
            "CharField", "TextField", "IntegerField", "DateTimeField",
            "BooleanField", "ForeignKey", "OneToOneField", "ManyToManyField",
            "FloatField", "DecimalField", "EmailField", "URLField", "PositiveIntegerField",
            "GenericForeignKey"
        }
        if v not in allowed_types:
            raise ValueError(f"Invalid field type '{v}'. Allowed types: {allowed_types}")
        return v

class ModelConfig(BaseModel):
    name: str
    fields: List[FieldConfig]

class StaticJSFile(BaseModel):
    name: str
    template: Optional[str] = None
    context: Optional[Dict[str, Any]] = {}
    content: Optional[str] = ""

class StaticFile(BaseModel):
    name: str
    content: Optional[str] = ""

class StaticModuleFile(BaseModel):
    name: str = "module.js"
    template: Optional[str] = "static/js/module.js.j2"
    context: Optional[Dict[str, Any]] = {}

class StaticJSConfig(BaseModel):
    module: Optional[Union[str, StaticModuleFile]] = "module.js"
    api: Optional[List[StaticJSFile]] = []
    page: Optional[List[StaticJSFile]] = []

class StaticConfig(BaseModel):
    js: Optional[StaticJSConfig] = StaticJSConfig()
    css: Optional[List[StaticFile]] = []
    img: Optional[List[StaticFile]] = []

class URLConfig(BaseModel):
    path: str
    view: Optional[str] = "TemplateView"
    template_name: str
    name: str

class ServiceConfig(BaseModel):
    enabled: bool = False
    template: str = "service.py.j2"
    output_dir: str = "services"
    per_model: bool = True

class AppConfig(BaseModel):
    app_name: str
    models: List[ModelConfig]
    static: Optional[StaticConfig] = None
    urls: Optional[List[URLConfig]] = []
    service: Optional[ServiceConfig] = ServiceConfig()
