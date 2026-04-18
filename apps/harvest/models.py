from django.db import models
from django.utils.translation import gettext_lazy as _
from apps.core.models import BaseModel

class Harvest(BaseModel):
    HARVEST_TYPES = [('crop', 'Cây trồng'), ('livestock', 'Vật nuôi'), ('other', 'Khác')]
    QUALITY_CHOICES = [('low', 'Thấp'), ('medium', 'Trung bình'), ('high', 'Cao'), ('premium', 'Cao cấp')]
    LIVESTOCK_PRODUCT_TYPES = [('meat', 'Thịt'), ('milk', 'Sữa'), ('egg', 'Trứng'), ('wool', 'Lông'), ('honey', 'Mật ong'),
                               ('manure', 'Phân bón'), ('bone', 'Xương'), ('skin', 'Da'), ('horn', 'Sừng'), ('feather', 'Lông vũ'),
                               ('blood', 'Máu'), ('organ', 'Nội tạng'), ('other', 'Khác'), ('fruit', 'Hoa quả'), ('vegetable', 'Rau củ'), 
                                ('grain', 'Ngũ cốc'), ('herb', 'Thảo mộc'), ('wood', 'Gỗ'), ('fiber', 'Sợi'), ('oil', 'Dầu'), 
                                ('spice', 'Gia vị'), ('flower', 'Hoa'), ('fungus', 'Nấm')]

    harvest_type = models.CharField(_("Loại thu hoạch"), max_length=20, choices=HARVEST_TYPES, default='crop')
    farm = models.ForeignKey('farm.Farm', on_delete=models.CASCADE, related_name='harvests', verbose_name=_("Trang trại"))
    crop = models.ForeignKey('crop.Crop', on_delete=models.CASCADE, related_name='harvests', null=True, blank=True, verbose_name=_("Cây trồng"))
    animal = models.ForeignKey('livestock.Animal', on_delete=models.CASCADE, related_name='harvests', null=True, blank=True, verbose_name=_("Vật nuôi"))
    product_type = models.CharField(_("Loại sản phẩm"), max_length=20, choices=LIVESTOCK_PRODUCT_TYPES, blank=True, null=True)
    harvest_date = models.DateField(_("Ngày thu hoạch"))
    quantity = models.FloatField(_("Sản lượng"))
    unit = models.CharField(_("Đơn vị"), max_length=20, default='kg')
    quality = models.CharField(_("Chất lượng"), max_length=20, choices=QUALITY_CHOICES)
    weight = models.FloatField(_("Trọng lượng"), null=True, blank=True, help_text=_("Trọng lượng thực tế (kg)"))
    volume = models.FloatField(_("Thể tích"), null=True, blank=True, help_text=_("Thể tích (lít)"))
    notes = models.TextField(_("Ghi chú"), blank=True)
    storage_location = models.ForeignKey('inventory.Storage', on_delete=models.SET_NULL, null=True, blank=True, verbose_name=_("Nơi lưu trữ"))
    grade = models.CharField(_("Hạng"), max_length=50, blank=True, null=True, help_text=_("Ví dụ: A, B, C, Loại 1, Loại 2"))
    batch_number = models.CharField(_("Số lô"), max_length=50, blank=True, null=True)
    expiry_date = models.DateField(_("Ngày hết hạn"), null=True, blank=True)
    processing_method = models.CharField(_("Phương pháp xử lý"), max_length=100, blank=True, null=True, help_text=_("Ví dụ: Giết mổ thủ công, Vắt sữa tự động..."))
    animal_status_after = models.CharField(_("Trạng thái vật nuôi sau thu hoạch"), max_length=50, blank=True, null=True, help_text=_("Ví dụ: Khỏe mạnh, Đã giết mổ, Đã bán..."))

    def __str__(self):
        return f"Harvest of {self.harvest_type} on {self.harvest_date}"

    class Meta:
        verbose_name = _("Thu hoạch")
        verbose_name_plural = _("Thu hoạch")