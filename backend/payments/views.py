from django.utils import timezone
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend

from payments.models import Payment
from payments.serializers import PaymentSerializer, PaymentVerifySerializer
from core.permissions import IsAdmin
from core.response import success_response
from orders.models import OrderStatusHistory


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'patch', 'head', 'options']
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['status', 'method', 'order']
    search_fields = ['order__order_number', 'reference_number']

    def get_queryset(self):
        user = self.request.user
        qs = Payment.objects.select_related('order', 'order__customer')
        if user.is_staff or getattr(user, 'role', None) == 'admin':
            return qs
        return qs.filter(order__customer=user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment = serializer.save()
        return success_response(PaymentSerializer(payment, context=self.get_serializer_context()).data,
                                 'Payment receipt submitted. Awaiting verification.', status.HTTP_201_CREATED)

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        serializer = self.get_serializer(page if page is not None else queryset, many=True)
        data = serializer.data
        if page is not None:
            return self.get_paginated_response(data)
        return success_response(data)

    @action(detail=True, methods=['patch'], permission_classes=[IsAuthenticated, IsAdmin])
    def verify(self, request, pk=None):
        """Admin verifies or rejects an uploaded payment receipt."""
        payment = self.get_object()
        serializer = PaymentVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        payment.status = serializer.validated_data['status']
        payment.admin_note = serializer.validated_data.get('admin_note', '')
        payment.verified_by = request.user
        payment.payment_date = timezone.now()
        payment.save()

        if payment.status == 'verified' and payment.order.status == 'pending':
            payment.order.status = 'confirmed'
            payment.order.save()
            OrderStatusHistory.objects.create(
                order=payment.order, status='confirmed',
                note='Payment verified; order confirmed.', changed_by=request.user,
            )

        return success_response(PaymentSerializer(payment, context=self.get_serializer_context()).data,
                                 f'Payment {payment.status}.')
