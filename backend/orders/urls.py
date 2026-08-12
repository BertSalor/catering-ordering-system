from rest_framework.routers import DefaultRouter
from django.urls import path, include
from orders.views import CartView, CartItemViewSet, OrderViewSet

router = DefaultRouter()
router.register('cart/items', CartItemViewSet, basename='cart-item')
router.register('orders', OrderViewSet, basename='order')

urlpatterns = [
    path('cart/', CartView.as_view(), name='cart'),
    path('', include(router.urls)),
]
