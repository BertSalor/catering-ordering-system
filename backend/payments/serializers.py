from rest_framework import serializers
from payments.models import Payment
from orders.models import Order


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    customer_name = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = ['id', 'order', 'order_number', 'customer_name', 'amount', 'method',
                  'reference_number', 'receipt_image', 'status', 'admin_note',
                  'payment_date', 'created_at', 'updated_at']
        read_only_fields = ['id', 'status', 'admin_note', 'payment_date', 'created_at', 'updated_at']

    def get_customer_name(self, obj):
        c = obj.order.customer
        return f'{c.first_name} {c.last_name}'.strip() or c.username

    def validate_order(self, value):
        request = self.context['request']
        if value.customer_id != request.user.id:
            raise serializers.ValidationError('You may only submit payment for your own order.')
        return value

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('Amount must be greater than zero.')
        return value

    def validate(self, attrs):
        order = attrs.get('order')
        if order and attrs.get('amount') is not None:
            # Server-side sanity check against the authoritative order total.
            if attrs['amount'] > order.total_amount:
                raise serializers.ValidationError('Payment amount cannot exceed the order total.')
        return attrs


class PaymentVerifySerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[('verified', 'Verified'), ('rejected', 'Rejected')])
    admin_note = serializers.CharField(required=False, allow_blank=True, max_length=255)
