"""
Signals de l'app follows.
Maintient à jour les compteurs dénormalisés followers_count et following_count
sur UserProfile. Ces compteurs sont lus très fréquemment (affichés sur chaque profil)
donc on les dénormalise pour éviter des COUNT() SQL à chaque requête.
"""
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import Follow


@receiver(post_save, sender=Follow)
def increment_follow_counts(sender, instance: Follow, created: bool, **kwargs):
    """
    Incrémente les compteurs quand un abonnement est créé.
    Utilise update() pour éviter les race conditions (atomique).
    """
    if created and instance.is_accepted:
        from apps.accounts.models import UserProfile
        from django.db.models import F

        UserProfile.objects.filter(user=instance.following).update(
            followers_count=F('followers_count') + 1
        )
        UserProfile.objects.filter(user=instance.follower).update(
            following_count=F('following_count') + 1
        )

        # Invalider le cache du feed du follower (nouveau contenu disponible)
        from apps.posts.feed import invalidate_feed_cache
        invalidate_feed_cache(instance.follower.pk)

        # Créer une notification pour la personne suivie
        from apps.notifications.tasks import send_notification
        send_notification.delay(
            recipient_id=instance.following.pk,
            actor_id=instance.follower.pk,
            notification_type='follow',
            target_id=None,
        )


@receiver(post_delete, sender=Follow)
def decrement_follow_counts(sender, instance: Follow, **kwargs):
    """
    Décrémente les compteurs quand un abonnement est supprimé.
    Utilise max(0, count-1) pour éviter les valeurs négatives.
    """
    from apps.accounts.models import UserProfile
    from django.db.models import F, Value
    from django.db.models.functions import Greatest

    UserProfile.objects.filter(user=instance.following).update(
        followers_count=Greatest(F('followers_count') - 1, Value(0))
    )
    UserProfile.objects.filter(user=instance.follower).update(
        following_count=Greatest(F('following_count') - 1, Value(0))
    )
