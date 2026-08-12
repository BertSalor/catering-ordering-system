from django.contrib import admin
from orders.models import Cart, CartItem, Order, OrderItem, OrderStatusHistory


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'customer', 'status', 'event_date', 'total_amount', 'created_at')
    list_filter = ('status', 'payment_method')
    search_fields = ('order_number', 'customer__username')
    inlines = [OrderItemInline, OrderStatusHistoryInline]


admin.site.register(Cart)
admin.site.register(CartItem)
