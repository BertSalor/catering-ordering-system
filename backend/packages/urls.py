from rest_framework.routers import DefaultRouter
from packages.views import CategoryViewSet, CateringPackageViewSet, MenuItemViewSet

router = DefaultRouter()
router.register('categories', CategoryViewSet, basename='category')
router.register('packages', CateringPackageViewSet, basename='package')
router.register('menu-items', MenuItemViewSet, basename='menu-item')

urlpatterns = router.urls
