from apps.core.services.base_service import BaseService
from apps.harvest.repositories.harvest.factory import get_harvest_repository

class HarvestService(BaseService):
    float_fields = ["quantity"]
    float_constraints = {
        "quantity": (0.0,99999.0),
    }
    choice_fields = {
        'harvest_type': ['crop', 'livestock', 'other'],
        'quality': ['low', 'medium', 'high', 'premium'],
        'unit': ['kg', 'g', 'tấn', 'lít', 'ml', 'con', 'quả', 'trứng', 'túi', 'hộp', 'cái', 'bông'],
        'product_type': [
            'meat', 'milk', 'egg', 'wool', 'honey', 
            'manure', 'bone', 'skin', 'horn', 'feather',
            'blood', 'organ', 'other',
            'fruit', 'vegetable', 'grain', 'herb', 'wood', 'fiber', 'oil', 'spice', 'flower', 'fungus'
        ]
    }
    date_fields = ["harvest_date"]

    def __init__(self, current_user):
        repository = get_harvest_repository()
        super().__init__(repository, current_user)