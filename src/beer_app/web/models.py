"""Per-account visit history."""
from django.conf import settings
from django.db import models


class Visit(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    pub_id = models.PositiveIntegerField()
    date = models.DateField()

    class Meta:
        constraints = [models.UniqueConstraint(fields=["user", "pub_id", "date"], name="unique_daily_visit")]
