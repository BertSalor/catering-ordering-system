import uuid
from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator
from packages.models import CateringPackage


class Cart(models.Model):
    """One active cart per customer."""
    customer = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Cart({self.customer.username})'

    @property
    def subtotal(self):
        return sum((item.line_total for item in self.items.select_related('package')), start=0)


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    package = models.ForeignKey(CateringPackage, on_delete=models.CASCADE, related_name='cart_items')
    quantity = models.PositiveIntegerField(default=1, validators=[MinValueValidator(1)])
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('cart', 'package')

    def __str__(self):
        return f'{self.quantity} x {self.package.name}'

    @property
    def line_total(self):
        return self.package.price * self.quantity


def generate_order_number():
    return f'ORD-{uuid.uuid4().hex[:10].upper()}'


class Order(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('preparing', 'Preparing'),
        ('ready', 'Ready'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )
    PAYMENT_METHOD_CHOICES = (
        ('cash', 'Cash'),
        ('gcash', 'GCash'),
        ('maya', 'Maya'),
        ('bank_transfer', 'Bank Transfer'),
    )

    order_number = models.CharField(max_length=20, unique=True, default=generate_order_number, editable=False)
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default='pending')

    event_date = models.DateField()
    event_time = models.TimeField()
    venue = models.CharField(max_length=255)
    contact_number = models.CharField(max_length=20)
    guest_count = models.PositiveIntegerField()
    special_requests = models.TextField(blank=True)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES)

    subtotal_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    STATUS_FLOW = ['pending', 'confirmed', 'preparing', 'ready', 'completed']

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.order_number

    @property
    def is_cancellable(self):
        return self.status in ('pending', 'confirmed')


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    package = models.ForeignKey(CateringPackage, on_delete=models.PROTECT, related_name='order_items')
    package_name = models.CharField(max_length=150)  # snapshot, survives package edits/deletes
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)  # snapshot at order time
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f'{self.quantity} x {self.package_name}'


class OrderStatusHistory(models.Model):
    """Audit trail powering the customer-facing tracking timeline."""
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='status_history')
    status = models.CharField(max_length=12, choices=Order.STATUS_CHOICES)
    note = models.CharField(max_length=255, blank=True)
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    changed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['changed_at']
        verbose_name_plural = 'Order status histories'
