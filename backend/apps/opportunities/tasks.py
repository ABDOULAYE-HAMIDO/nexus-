from celery import shared_task
import logging

logger = logging.getLogger(__name__)

@shared_task
def send_job_alert(job_offer_id: int):
    """Notifie les utilisateurs ayant des alertes matchant cette offre."""
    from .models import JobOffer, JobAlert
    from apps.notifications.tasks import send_notification
    try:
        offer = JobOffer.objects.get(pk=job_offer_id)
        alerts = JobAlert.objects.filter(is_active=True, keywords__overlap=offer.skills_required)
        for alert in alerts:
            send_notification.delay(
                recipient_id=alert.user_id,
                actor_id=offer.author_id,
                notification_type='system',
                text=f"Nouvelle offre correspondant à votre alerte : {offer.title}",
            )
        logger.info(f"Alertes envoyées pour l'offre #{job_offer_id}")
    except JobOffer.DoesNotExist:
        logger.error(f"JobOffer #{job_offer_id} introuvable")
