from django.db import transaction
from rest_framework import serializers
from packages.models import CateringPackage
from orders.models import Cart, CartItem, Order, OrderItem, OrderStatusHistory


# ---------- Cart ----------

class CartItemSerializer(serializers.ModelSerializer):
    package_name = serializers.CharField(source='package.name', read_only=True)
    package_image = serializers.ImageField(source='package.image', read_only=True)
    unit_price = serializers.DecimalField(source='package.price', max_digits=10, decimal_places=2, read_only=True)
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    package_status = serializers.CharField(source='package.status', read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'package', 'package_name', 'package_image', 'package_status',
                  'unit_price', 'quantity', 'line_total', 'added_at']

    def validate_package(self, value):
        if value.status != 'active':
            raise serializers.ValidationError('This package is currently unavailable.')
        return value

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError('Quantity must be at least 1.')
        return value


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_items = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'items', 'subtotal', 'total_items', 'updated_at']

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())


# ---------- Orders ----------

class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    package_image = serializers.ImageField(source='package.image', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'package', 'package_name', 'package_image', 'unit_price', 'quantity', 'line_total']


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ['id', 'status', 'note', 'changed_at']


class OrderListSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    item_count = serializers.IntegerField(source='items.count', read_only=True)
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ['id', 'order_number', 'customer', 'customer_name', 'status', 'event_date',
                  'event_time', 'venue', 'guest_count', 'total_amount', 'payment_method',
                  'payment_status', 'item_count', 'created_at']

    def get_customer_name(self, obj):
        return f'{obj.customer.first_name} {obj.customer.last_name}'.strip() or obj.customer.username

    def get_payment_status(self, obj):
        payment = obj.payments.order_by('-created_at').first()
        return payment.status if payment else 'unpaid'


class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    customer_name = serializers.SerializerMethodField()
    customer_email = serializers.CharField(source='customer.email', read_only=True)
    is_cancellable = serializers.BooleanField(read_only=True)
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ['id', 'order_number', 'customer', 'customer_name', 'customer_email', 'status',
                  'event_date', 'event_time', 'venue', 'contact_number', 'guest_count',
                  'special_requests', 'payment_method', 'subtotal_amount', 'total_amount',
                  'items', 'status_history', 'is_cancellable', 'payment_status',
                  'created_at', 'updated_at']

    def get_customer_name(self, obj):
        return f'{obj.customer.first_name} {obj.customer.last_name}'.strip() or obj.customer.username

    def get_payment_status(self, obj):
        payment = obj.payments.order_by('-created_at').first()
        return payment.status if payment else 'unpaid'


class OrderCreateSerializer(serializers.ModelSerializer):
    """
    Creates an order from the customer's current cart.
    Prices are NEVER trusted from the frontend - they are recalculated
    server-side from the live CateringPackage.price at order time.
    """

    class Meta:
        model = Order
        fields = ['event_date', 'event_time', 'venue', 'contact_number',
                  'guest_count', 'special_requests', 'payment_method']

    def validate_guest_count(self, value):
        if value < 1:
            raise serializers.ValidationError('Guest count must be at least 1.')
        return value

    def validate(self, attrs):
        request = self.context['request']
        cart = getattr(request.user, 'cart', None)
        if not cart or not cart.items.exists():
            raise serializers.ValidationError('Your cart is empty.')

        for item in cart.items.select_related('package').all():
            if item.package.status != 'active':
                raise serializers.ValidationError(
                    f'"{item.package.name}" is no longer available. Please remove it from your cart.'
                )
            if attrs['guest_count'] and item.package.guest_capacity and attrs['guest_count'] > item.package.guest_capacity * item.quantity:
                raise serializers.ValidationError(
                    f'Guest count exceeds the capacity of "{item.package.name}" for the selected quantity.'
                )
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        request = self.context['request']
        user = request.user
        cart = user.cart

        order = Order.objects.create(customer=user, status='pending', **validated_data)

        subtotal = 0
        for cart_item in cart.items.select_related('package').all():
            package = cart_item.package
            unit_price = package.price  # authoritative, server-side price
            OrderItem.objects.create(
                order=order,
                package=package,
                package_name=package.name,
                unit_price=unit_price,
                quantity=cart_item.quantity,
            )
            subtotal += unit_price * cart_item.quantity

        order.subtotal_amount = subtotal
        order.total_amount = subtotal  # no taxes/fees modeled; extend here if needed
        order.save()

        OrderStatusHistory.objects.create(order=order, status='pending', note='Order placed by customer.', changed_by=user)

        cart.items.all().delete()
        return order


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.STATUS_CHOICES)
    note = serializers.CharField(required=False, allow_blank=True, max_length=255)
