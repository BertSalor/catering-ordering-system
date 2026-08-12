from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from packages.models import CateringPackage
from orders.models import Order


class Review(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    package = models.ForeignKey(CateringPackage, on_delete=models.CASCADE, related_name='reviews')
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        # One review per completed order+package combination - prevents duplicate spam reviews.
        unique_together = ('user', 'order', 'package')

    def __str__(self):
        return f'{self.user.username} rated {self.package.name}: {self.rating}/5'
