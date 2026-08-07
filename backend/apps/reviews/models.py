from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class Review(models.Model):
    reviewer     = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='reviews_given')
    manufacturer = models.ForeignKey('users.User', on_delete=models.CASCADE, related_name='reviews_received')
    rating       = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    body         = models.TextField(blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table     = 'reviews'
        unique_together = ['reviewer', 'manufacturer']
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.reviewer.username} → {self.manufacturer.username} ({self.rating}★)'

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Auto-update manufacturer's average rating
        try:
            self.manufacturer.manufacturer_profile.update_rating()
        except Exception:
            pass
