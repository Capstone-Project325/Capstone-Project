from django.db import models
from django.conf import settings


class CustomerProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="customer_profile"
    )

    phone = models.CharField(
        max_length=30,
        blank=True,
        default=""
    )

    birthday = models.DateField(
        null=True,
        blank=True
    )

    points = models.PositiveIntegerField(
        default=0
    )

    points_redeemed = models.PositiveIntegerField(
        default=0
    )

    redeemed_rewards = models.JSONField(
        default=list,
        blank=True
    )

    def __str__(self):
        return self.user.get_username()