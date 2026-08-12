from rest_framework import serializers
from reviews.models import Review
from orders.models import Order, OrderItem


class ReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    package_name = serializers.CharField(source='package.name', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'user', 'customer_name', 'package', 'package_name', 'order',
                  'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']

    def get_customer_name(self, obj):
        return f'{obj.user.first_name} {obj.user.last_name}'.strip() or obj.user.username

    def validate(self, attrs):
        request = self.context['request']
        order = attrs['order']
        package = attrs['package']

        if order.customer_id != request.user.id:
            raise serializers.ValidationError('You may only review your own orders.')
        if order.status != 'completed':
            raise serializers.ValidationError('You can only review packages from completed orders.')
        if not OrderItem.objects.filter(order=order, package=package).exists():
            raise serializers.ValidationError('This package was not part of the selected order.')
        if Review.objects.filter(user=request.user, order=order, package=package).exists():
            raise serializers.ValidationError('You have already reviewed this package for this order.')
        return attrs

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
