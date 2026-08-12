from django.db.models import Avg, Count
from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from packages.models import Category, CateringPackage, MenuItem
from packages.serializers import (
    CategorySerializer, CateringPackageListSerializer,
    CateringPackageDetailSerializer, MenuItemSerializer,
)
from packages.permissions import IsAdminOrReadOnly
from packages.filters import CateringPackageFilter
from core.response import success_response


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']


class CateringPackageViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = CateringPackageFilter
    search_fields = ['name', 'description', 'category__name']
    ordering_fields = ['price', 'created_at', 'name']

    def get_queryset(self):
        qs = CateringPackage.objects.select_related('category').annotate(
            average_rating=Avg('reviews__rating'),
            review_count=Count('reviews'),
        )
        # Customers (and anonymous visitors) only see active packages;
        # admins can see everything for management purposes.
        user = self.request.user
        if not (user.is_authenticated and (user.is_staff or getattr(user, 'role', None) == 'admin')):
            qs = qs.filter(status='active')
        return qs

    def get_serializer_class(self):
        if self.action == 'list':
            return CateringPackageListSerializer
        return CateringPackageDetailSerializer


class MenuItemViewSet(viewsets.ModelViewSet):
    serializer_class = MenuItemSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['package', 'status', 'category']
    search_fields = ['name', 'description']

    def get_queryset(self):
        return MenuItem.objects.select_related('package').all()
