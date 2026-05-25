import logging

logger = logging.getLogger(__name__)

THRESHOLD_REVIEW = 0.7
THRESHOLD_AUTO_DELETE = 0.95

def get_toxicity_score(text: str) -> dict:
    if not text or len(text.strip()) < 10:
        return {'toxicity': 0.0}
    try:
        from detoxify import Detoxify
        results = Detoxify('multilingual').predict(text)
        return {k: float(v) for k, v in results.items()}
    except Exception as e:
        logger.warning(f"Erreur detoxify: {e}. Modération désactivée.")
        return {'toxicity': 0.0}

def moderate_post(post_id: int) -> str:
    from apps.posts.models import Post
    post = Post.objects.get(pk=post_id)
    if not post.content:
        return 'approved'
    scores = get_toxicity_score(post.content)
    max_score = max(scores.values())
    if max_score >= THRESHOLD_AUTO_DELETE:
        Post.objects.filter(pk=post_id).update(status='deleted')
        logger.warning(f"Post #{post_id} supprimé automatiquement (score: {max_score:.2f})")
        _notify_admin_auto_delete(post_id, max_score, scores)
        return 'auto_deleted'
    elif max_score >= THRESHOLD_REVIEW:
        Post.objects.filter(pk=post_id).update(status='under_review')
        logger.info(f"Post #{post_id} mis en révision (score: {max_score:.2f})")
        _notify_moderator(post_id, max_score, scores)
        return 'under_review'
    return 'approved'

def _notify_moderator(post_id: int, score: float, scores: dict):
    logger.info(f"Modération requise pour post #{post_id}: {scores}")

def _notify_admin_auto_delete(post_id: int, score: float, scores: dict):
    logger.warning(f"Suppression auto post #{post_id}: score={score:.2f}, détails={scores}")
