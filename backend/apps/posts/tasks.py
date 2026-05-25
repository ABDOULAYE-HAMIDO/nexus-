from celery import shared_task
from django.core.cache import cache
from django.utils import timezone


@shared_task
def invalidate_follower_feeds(author_id):
    """
    Invalide le cache du feed personnalisé de tous les abonnés d'un auteur
    quand il publie un nouveau post.
    """
    from apps.follows.models import Follow
    follower_ids = Follow.objects.filter(
        following_id=author_id
    ).values_list('follower_id', flat=True)

    for follower_id in follower_ids:
        cache_key = f"feed:personalized:{follower_id}"
        cache.delete(cache_key)


@shared_task
def publish_scheduled_posts():
    """
    Tâche périodique Celery : publie les posts planifiés dont l'heure est arrivée.
    S'exécute toutes les minutes (configuré dans Celery Beat).
    """
    from .models import Post
    now = timezone.now()
    posts_to_publish = Post.objects.filter(
        status='scheduled',
        scheduled_at__lte=now,
    )
    for post in posts_to_publish:
        post.status = 'published'
        post.published_at = now
        post.save(update_fields=['status', 'published_at'])


@shared_task
def index_post_elasticsearch(post_id):
    """
    Indexe un post dans Elasticsearch pour la recherche.
    """
    try:
        from .models import Post
        from apps.search.documents import PostDocument
        post = Post.objects.get(pk=post_id)
        PostDocument().update(post)
    except Exception:
        pass


@shared_task
def cleanup_orphan_media():
    """
    Nettoie les fichiers média qui ne sont attachés à aucun post.
    S'exécute périodiquement.
    """
    from apps.media.models import MediaFile
    from django.db.models import Count
    orphan_media = MediaFile.objects.annotate(
        post_count=Count('posts')
    ).filter(post_count=0)

    for media in orphan_media:
        media.delete()
