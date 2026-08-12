from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from accounts.views import RegisterView, CustomTokenObtainPairView, ProfileView, ChangePasswordView, AdminUserListView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('admin/customers/', AdminUserListView.as_view(), name='admin-customers'),
]

