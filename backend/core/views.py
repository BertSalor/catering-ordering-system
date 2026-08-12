from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from core.permissions import IsAdmin
from core.response import success_response
from accounts.models import User
from packages.models import CateringPackage
from orders.models import Order
from payments.models import Payment


class AdminDashboardStatsView(APIView):
    """Aggregated statistics for the admin dashboard."""
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        total_customers = User.objects.filter(role='customer').count()
        total_packages = CateringPackage.objects.count()
        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status='pending').count()
        confirmed_orders = Order.objects.filter(status='confirmed').count()
        preparing_orders = Order.objects.filter(status='preparing').count()
        ready_orders = Order.objects.filter(status='ready').count()
        completed_orders = Order.objects.filter(status='completed').count()
        cancelled_orders = Order.objects.filter(status='cancelled').count()
        pending_payments = Payment.objects.filter(status='pending').count()
        verified_payments = Payment.objects.filter(status='verified').count()

        total_sales = Order.objects.filter(status='completed').aggregate(
            total=Sum('total_amount')
        )['total'] or 0

        thirty_days_ago = timezone.now() - timedelta(days=30)
        recent_orders = Order.objects.filter(created_at__gte=thirty_days_ago).count()

        top_packages = list(
            CateringPackage.objects.annotate(
                order_count=Count('order_items', filter=Q(order_items__order__status__in=['confirmed', 'preparing', 'ready', 'completed']))
            ).order_by('-order_count')[:5].values('id', 'name', 'order_count')
        )

        recent_order_list = list(
            Order.objects.select_related('customer').order_by('-created_at')[:8].values(
                'id', 'order_number', 'customer__first_name', 'customer__last_name',
                'status', 'total_amount', 'created_at'
            )
        )

        return success_response({
            'total_customers': total_customers,
            'total_packages': total_packages,
            'total_orders': total_orders,
            'pending_orders': pending_orders,
            'confirmed_orders': confirmed_orders,
            'preparing_orders': preparing_orders,
            'ready_orders': ready_orders,
            'completed_orders': completed_orders,
            'cancelled_orders': cancelled_orders,
            'pending_payments': pending_payments,
            'verified_payments': verified_payments,
            'total_sales': total_sales,
            'recent_orders_30d': recent_orders,
            'top_packages': top_packages,
            'recent_orders': recent_order_list,
        })
