from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import cart, cart_item, product_category, voucher_categories, product, product_image, product_review, voucher_products, voucher, voucher_usage, order, order_item

router = DefaultRouter()
router.register(r'carts', cart.CartViewSet, basename='carts')
router.register(r'cart-items', cart_item.CartItemViewSet, basename='cart-items')
router.register(r'products', product.ProductViewSet, basename='products')
router.register(r'product-categories', product_category.ProductCategoryViewSet, basename='product-categorys')
router.register(r'product-images', product_image.ProductImageViewSet, basename='product-images')
router.register(r'product-reviews', product_review.ProductReviewViewSet, basename='product-reviews')
router.register(r'vouchers', voucher.VoucherViewSet, basename='vouchers')
router.register(r'voucher-categories', voucher_categories.VoucherCategoriesViewSet, basename='voucher-categorys')
router.register(r'voucher-products', voucher_products.VoucherProductsViewSet, basename='voucher-products')
router.register(r'voucher-usages', voucher_usage.VoucherUsageViewSet, basename='voucher-usages')
router.register(r'orders', order.OrderViewSet, basename='orders')
router.register(r'order-items', order_item.OrderItemViewSet, basename='order-items')

urlpatterns = [
    path('', include(router.urls)),
]
