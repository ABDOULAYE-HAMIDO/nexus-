from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Subscription

@receiver(post_save, sender=Subscription)
def update_premium_status(sender, instance: Subscription, created: bool, **kwargs):
    """Met à jour is_premium/is_organization sur CustomUser quand Subscription change."""
    from apps.accounts.models import CustomUser
    CustomUser.objects.filter(pk=instance.user_id).update(
        is_premium=instance.is_premium,
        is_organization=instance.is_organization,
    )
