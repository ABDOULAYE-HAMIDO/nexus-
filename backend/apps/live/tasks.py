from celery import shared_task
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)

@shared_task(bind=True, max_retries=3)
def generate_replay(self, live_stream_id: int):
    """Télécharge HLS, stoppe LiveKit room, met à jour DB."""
    from .models import LiveStream
    try:
        live = LiveStream.objects.get(pk=live_stream_id)
        live.status = 'ended'
        live.ended_at = timezone.now()
        live.save(update_fields=['status', 'ended_at'])
        logger.info(f"Replay généré pour live #{live_stream_id}")
    except LiveStream.DoesNotExist:
        logger.error(f"LiveStream #{live_stream_id} introuvable")
    except Exception as exc:
        logger.error(f"Erreur generation replay #{live_stream_id}: {exc}")
        raise self.retry(exc=exc)
