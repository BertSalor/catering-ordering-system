from rest_framework import viewsets, filters, status
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated

from reviews.models import Review
from reviews.serializers import ReviewSerializer
from core.response import success_response


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    http_method_names = ['get', 'post', 'delete', 'head', 'options']
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['package', 'user', 'rating']
    ordering_fields = ['created_at', 'rating']

    def get_permissions(self):
        if self.action in ('create', 'destroy'):
            return [IsAuthenticated()]
        return [IsAuthenticatedOrReadOnly()]

    def get_queryset(self):
        return Review.objects.select_related('user', 'package').all()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = serializer.save()
        return success_response(ReviewSerializer(review).data, 'Review submitted. Thank you!', status.HTTP_201_CREATED)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        serializer = self.get_serializer(page if page is not None else queryset, many=True)
        data = serializer.data
        if page is not None:
            return self.get_paginated_response(data)
        return success_response(data)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        user = request.user
        if instance.user_id != user.id and not (user.is_staff or getattr(user, 'role', None) == 'admin'):
            return success_response(None, 'You cannot delete this review.', status.HTTP_403_FORBIDDEN)
        instance.delete()
        return success_response(None, 'Review deleted.')
