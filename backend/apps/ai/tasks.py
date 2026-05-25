import logging
from celery import shared_task
from .recommender import get_recommendations

@shared_task
def refresh_recommendations(user_id):
    get_recommendations(user_id, force_refresh=True)

@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def moderate_content(self, post_id):
    from .moderator import moderate_post
    try:
        result = moderate_post(post_id)
        logger = logging.getLogger(__name__)
        logger.info(f"Modération post #{post_id}: {result}")
    except Exception as exc:
        logger = logging.getLogger(__name__)
        logger.error(f"Erreur modération post #{post_id}: {exc}")
        raise self.retry(exc=exc)
