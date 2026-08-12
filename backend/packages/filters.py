import django_filters
from packages.models import CateringPackage


class CateringPackageFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    category = django_filters.NumberFilter(field_name='category__id')
    guest_capacity_min = django_filters.NumberFilter(field_name='guest_capacity', lookup_expr='gte')

    class Meta:
        model = CateringPackage
        fields = ['category', 'status', 'min_price', 'max_price']
