from django.urls import path
from core.views import AdminDashboardStatsView

urlpatterns = [
    path('admin/dashboard-stats/', AdminDashboardStatsView.as_view(), name='admin-dashboard-stats'),
]
