from apps.crop.repositories.crop_stage.factory import get_crop_stage_repository
from apps.core.services.base_service import BaseService

class CropStageService(BaseService):
    string_fields = ['name', 'description']
    date_fields = ['start_date', 'end_date']
    string_length_constraints = {
        'name': 50, 
        'description': 250
    }
    boolean_fields = ['completed']
    
    def __init__(self, current_user):
        repository = get_crop_stage_repository()
        super().__init__(repository, current_user)
    