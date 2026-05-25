"""
Signals de l'app accounts.

- Crée automatiquement un UserProfile à la création de chaque CustomUser.
- Crée un customer Stripe à l'inscription (via tâche Celery).
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import CustomUser, UserProfile


@receiver(post_save, sender=CustomUser)
def create_user_profile(sender, instance: CustomUser, created: bool, **kwargs):
    """
    Crée un UserProfile dès qu'un CustomUser est créé.
    Ce signal garantit qu'il existe toujours un profil pour chaque user.
    """
    if created:
        UserProfile.objects.create(user=instance)

        # Lancer la tâche Celery pour créer le customer Stripe
        from .tasks import create_stripe_customer
        create_stripe_customer.delay(instance.pk)

        # Envoyer l'email de bienvenue
        from .tasks import send_welcome_email
        send_welcome_email.delay(instance.pk)


@receiver(post_save, sender=CustomUser)
def save_user_profile(sender, instance: CustomUser, **kwargs):
    """
    Sauvegarde le profil quand le user est sauvegardé.
    Nécessaire si le profil n'a pas été créé via le signal create_user_profile.
    """
    if hasattr(instance, 'profile'):
        instance.profile.save()
