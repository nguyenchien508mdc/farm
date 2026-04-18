# apps/crop/exceptions.py
from django.core.exceptions import ValidationError
from rest_framework import status
from typing import Optional, Dict, Any

class CropBaseException(Exception):
    """Base exception cho tất cả lỗi liên quan đến Crop"""
    default_detail = "Crop operation failed"
    default_code = "crop_error"
    status_code = status.HTTP_400_BAD_REQUEST
    
    def __init__(
        self,
        detail: Optional[str] = None,
        code: Optional[str] = None,
        extra_data: Optional[Dict[str, Any]] = None
    ):
        self.detail = detail or self.default_detail
        self.code = code or self.default_code
        self.extra_data = extra_data or {}
        
    def __str__(self):
        return f"[{self.code}] {self.detail}"
    
    def to_dict(self) -> Dict[str, Any]:
        """Chuyển exception thành dictionary để trả về API"""
        return {
            "error": self.detail,
            "code": self.code,
            **self.extra_data
        }

class CropNotFound(CropBaseException):
    """Khi không tìm thấy cây trồng"""
    default_detail = "Crop not found"
    default_code = "crop_not_found"
    status_code = status.HTTP_404_NOT_FOUND
    
    def __init__(self, crop_id: Optional[int] = None):
        extra = {"crop_id": crop_id} if crop_id else {}
        super().__init__(
            detail=f"Crop {crop_id} not found" if crop_id else self.default_detail,
            extra_data=extra
        )

class InvalidCropStatus(CropBaseException):
    """Khi trạng thái cây trồng không hợp lệ cho thao tác"""
    default_detail = "Invalid crop status for this operation"
    default_code = "invalid_crop_status"
    
    def __init__(
        self,
        current_status: Optional[str] = None,
        required_status: Optional[str] = None
    ):
        detail = self.default_detail
        if current_status and required_status:
            detail = f"Cannot perform operation. Current status: {current_status}, Required: {required_status}"
            
        super().__init__(
            detail=detail,
            extra_data={
                "current_status": current_status,
                "required_status": required_status
            }
        )

class CropStageError(CropBaseException):
    """Lỗi liên quan đến giai đoạn phát triển"""
    default_detail = "Crop stage operation failed"
    default_code = "crop_stage_error"
    
    def __init__(self, message: Optional[str] = None):
        super().__init__(detail=message or self.default_detail)

class HarvestError(CropBaseException):
    """Lỗi liên quan đến thu hoạch"""
    default_detail = "Harvest operation failed"
    default_code = "harvest_error"
    status_code = status.HTTP_422_UNPROCESSABLE_ENTITY
    
    def __init__(self, message: Optional[str] = None, crop_id: Optional[int] = None):
        extra = {"crop_id": crop_id} if crop_id else {}
        super().__init__(
            detail=message or self.default_detail,
            extra_data=extra
        )

class CropValidationError(ValidationError):
    """Lỗi validate dữ liệu cây trồng"""
    def __init__(self, message: str, field: Optional[str] = None):
        super().__init__(message, code="invalid_crop_data")
        self.field = field
        
    def to_dict(self) -> Dict[str, Any]:
        """Chuyển thành dictionary để trả về API"""
        return {
            "error": str(self),
            "code": self.code,
            "field": self.field
        }