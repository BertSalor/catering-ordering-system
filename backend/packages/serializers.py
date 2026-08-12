from rest_framework import serializers
from packages.models import Category, CateringPackage, MenuItem


class CategorySerializer(serializers.ModelSerializer):
    package_count = serializers.IntegerField(source='packages.count', read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'package_count', 'created_at']


class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = ['id', 'package', 'name', 'description', 'category', 'image', 'quantity', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']


class CateringPackageListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = CateringPackage
        fields = ['id', 'name', 'description', 'category', 'category_name', 'price', 'image',
                  'guest_capacity', 'status', 'average_rating', 'review_count', 'created_at']


class CateringPackageDetailSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)
    menu_items = MenuItemSerializer(many=True, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = CateringPackage
        fields = ['id', 'name', 'description', 'category', 'category_name', 'price', 'image',
                  'guest_capacity', 'status', 'menu_items', 'average_rating', 'review_count',
                  'created_at', 'updated_at']

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError('Price must be greater than zero.')
        return value
