"""
Tâches Celery de l'app accounts.

- send_welcome_email : envoie un email de bienvenue au nouvel utilisateur
- create_stripe_customer : crée le customer Stripe et sauvegarde l'ID
- resync_oauth_profile : resynchronise les données du profil depuis OAuth
"""
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_welcome_email(self, user_id: int):
    """
    Envoie un email de bienvenue personnalisé au nouvel utilisateur.
    Retry automatique si l'envoi échoue (max 3 fois).
    """
    try:
        from .models import CustomUser
        user = CustomUser.objects.get(pk=user_id)
        send_mail(
            subject='Bienvenue sur NEXUS INTELLECTUEL 🧠',
            message=f"""
Bonjour {user.username},

Bienvenue dans le réseau des esprits curieux !

Votre compte NEXUS a été créé avec succès.
Complétez votre profil pour commencer à connecter avec d'autres intellectuels.

À bientôt sur NEXUS.
            """,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
        logger.info(f"Email de bienvenue envoyé à {user.email}")
    except Exception as exc:
        logger.error(f"Erreur envoi email de bienvenue (user {user_id}): {exc}")
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def create_stripe_customer(self, user_id: int):
    """
    Crée un customer Stripe pour l'utilisateur et sauvegarde l'ID.
    Appelé à la création du compte. Ne bloque pas la création du compte.
    """
    import stripe
    from .models import CustomUser

    try:
        stripe.api_key = settings.STRIPE_SECRET_KEY
        if not stripe.api_key:
            logger.warning("Stripe non configuré — customer non créé.")
            return

        if stripe.api_key == 'sk_test_placeholder':
            logger.warning("Stripe placeholder détecté — customer non créé en test.")
            return

        user = CustomUser.objects.get(pk=user_id)
        customer = stripe.Customer.create(
            email=user.email,
            metadata={'nexus_user_id': user_id, 'username': user.username}
        )

        user.stripe_customer_id = customer.id
        user.save(update_fields=['stripe_customer_id'])
        logger.info(f"Stripe customer créé pour {user.username}: {customer.id}")

    except stripe.AuthenticationError as exc:
        logger.warning(f"Stripe authentication échouée pour l'utilisateur {user_id} — skipping.")
        return
    except Exception as exc:
        logger.error(f"Erreur création Stripe customer (user {user_id}): {exc}")
        raise self.retry(exc=exc)


@shared_task
def resync_oauth_profile(user_id: int, provider: str):
    """
    Resynchronise les données du profil depuis le fournisseur OAuth.
    Appelé quand un user se reconnecte via OAuth.
    """
    try:
        from .models import CustomUser, UserProfile
        user = CustomUser.objects.select_related('profile').get(pk=user_id)
        # La logique de resync dépend du provider (Google, GitHub, LinkedIn)
        # Elle est gérée dans apps/accounts/backends.py
        logger.info(f"Resync OAuth profil {user.username} via {provider}")
    except Exception as e:
        logger.error(f"Erreur resync OAuth (user {user_id}): {e}")
