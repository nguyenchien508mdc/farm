from typing import Any, Dict, List, Optional, Tuple
from datetime import datetime
from asgiref.sync import sync_to_async
from django.core.files.storage import default_storage

import csv
import io
from typing import IO

from apps.core.services.base_service import BaseService
from apps.inventory.repositories.supplier.factory import get_supplier_repository


class SupplierService(BaseService):
    def __init__(self, current_user):
        repository = get_supplier_repository()
        super().__init__(repository, current_user)
