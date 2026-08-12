from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import viewsets, status, filters
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend

from orders.models import Cart, CartItem, Order, OrderStatusHistory
from orders.serializers import (
    CartSerializer, CartItemSerializer, OrderListSerializer, OrderDetailSerializer,
    OrderCreateSerializer, OrderStatusUpdateSerializer,
)
from core.permissions import IsAdmin
from core.response import success_response


class CartView(APIView):
    """GET the current user's cart (auto-created on first access)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(customer=request.user)
        return success_response(CartSerializer(cart).data)

    def delete(self, request):
        cart, _ = Cart.objects.get_or_create(customer=request.user)
        cart.items.all().delete()
        return success_response(CartSerializer(cart).data, 'Cart cleared.')


class CartItemViewSet(viewsets.ModelViewSet):
    """Add / update / remove items in the logged-in customer's cart."""
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        cart, _ = Cart.objects.get_or_create(customer=self.request.user)
        return CartItem.objects.filter(cart=cart).select_related('package')

    def create(self, request, *args, **kwargs):
        cart, _ = Cart.objects.get_or_create(customer=request.user)
        package_id = request.data.get('package')
        quantity = int(request.data.get('quantity', 1))

        existing = CartItem.objects.filter(cart=cart, package_id=package_id).first()
        if existing:
            existing.quantity += quantity
            existing.save()
            serializer = self.get_serializer(existing)
            return success_response(serializer.data, 'Cart updated.', status.HTTP_200_OK)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(cart=cart)
        return success_response(serializer.data, 'Item added to cart.', status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(serializer.data, 'Cart item updated.')

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return success_response(None, 'Item removed from cart.')


class OrderViewSet(viewsets.ModelViewSet):
    http_method_names = ['get', 'post', 'patch', 'head', 'options']
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'payment_method']
    search_fields = ['order_number', 'venue', 'customer__username', 'customer__email']
    ordering_fields = ['created_at', 'event_date', 'total_amount']

    def get_permissions(self):
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.select_related('customer').prefetch_related('items', 'status_history', 'payments')
        if user.is_staff or getattr(user, 'role', None) == 'admin':
            return qs
        return qs.filter(customer=user)

    def get_serializer_class(self):
        if self.action == 'list':
            return OrderListSerializer
        if self.action == 'create':
            return OrderCreateSerializer
        return OrderDetailSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return success_response(OrderDetailSerializer(order).data, 'Order created successfully.', status.HTTP_201_CREATED)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        return success_response(OrderDetailSerializer(instance).data)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        serializer = self.get_serializer(page if page is not None else queryset, many=True)
        data = serializer.data
        if page is not None:
            return self.get_paginated_response(data)
        return success_response(data)

    @action(detail=True, methods=['patch'], permission_classes=[IsAuthenticated, IsAdmin])
    def update_status(self, request, pk=None):
        """Admin-only: move an order through its lifecycle (confirmed -> preparing -> ready -> completed), or cancel it."""
        order = self.get_object()
        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data['status']
        note = serializer.validated_data.get('note', '')

        if order.status == 'completed' and new_status != 'completed':
            return success_response(None, 'Completed orders cannot be changed.', status.HTTP_400_BAD_REQUEST)
        if order.status == 'cancelled':
            return success_response(None, 'Cancelled orders cannot be changed.', status.HTTP_400_BAD_REQUEST)

        order.status = new_status
        order.save()
        OrderStatusHistory.objects.create(order=order, status=new_status, note=note, changed_by=request.user)
        return success_response(OrderDetailSerializer(order).data, f'Order status updated to {order.get_status_display()}.')

    @action(detail=True, methods=['patch'])
    def cancel(self, request, pk=None):
        """Customer (owner) or admin may cancel an order while it is still cancellable."""
        order = self.get_object()
        user = request.user
        is_owner = order.customer_id == user.id
        is_admin = user.is_staff or getattr(user, 'role', None) == 'admin'
        if not (is_owner or is_admin):
            return success_response(None, 'You cannot cancel this order.', status.HTTP_403_FORBIDDEN)
        if not order.is_cancellable:
            return success_response(None, 'This order can no longer be cancelled.', status.HTTP_400_BAD_REQUEST)

        order.status = 'cancelled'
        order.save()
        OrderStatusHistory.objects.create(order=order, status='cancelled', note='Cancelled by customer.' if is_owner and not is_admin else 'Cancelled by admin.', changed_by=user)
        return success_response(OrderDetailSerializer(order).data, 'Order cancelled.')
