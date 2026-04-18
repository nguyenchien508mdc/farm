# apps/sales/urls.py
from django.urls import path
from django.views.generic import TemplateView

app_name = 'sales'

urlpatterns = [
    path('', TemplateView.as_view(template_name='blank_app.html'), name='sales'),
    path('cart/', TemplateView.as_view(template_name='blank_app.html'), name='sales-cart'),
    path('cartitem/', TemplateView.as_view(template_name='blank_app.html'), name='sales-cartitem'),
    path('productcategory/', TemplateView.as_view(template_name='blank_app.html'), name='sales-productcategory'),
    path('vouchercategories/', TemplateView.as_view(template_name='blank_app.html'), name='sales-vouchercategories'),
    path('product/', TemplateView.as_view(template_name='blank_app.html'), name='sales-product'),
    path('productimage/', TemplateView.as_view(template_name='blank_app.html'), name='sales-productimage'),
    path('productreview/', TemplateView.as_view(template_name='blank_app.html'), name='sales-productreview'),
    path('voucherproducts/', TemplateView.as_view(template_name='blank_app.html'), name='sales-voucherproducts'),
    path('voucher/', TemplateView.as_view(template_name='blank_app.html'), name='sales-voucher'),
    path('voucherusage/', TemplateView.as_view(template_name='blank_app.html'), name='sales-voucherusage'),
    path('order/', TemplateView.as_view(template_name='blank_app.html'), name='sales-order'),
    path('orderitem/', TemplateView.as_view(template_name='blank_app.html'), name='sales-orderitem'),
    path('dashboard/', TemplateView.as_view(template_name='blank_app.html'), name='sales-dashboard'),
]
