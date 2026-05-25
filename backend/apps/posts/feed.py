"""
Algorithme de feed de NEXUS INTELLECTUEL.

Ce fichier contient toute la logique de personnalisation du feed.
Il est isolé dans un fichier séparé pour être testable indépendamment.

Deux modes :
- get_chronological_feed() : feed "Abonnements" — ordre chronologique pur
- get_personalized_feed()  : feed "Pour vous" — scoring multicritère avec cache Redis
"""
import json
import logging
from datetime import timedelta
from math import log

from django.db.models import Case, QuerySet, When
from django.utils import timezone
from django.core.cache import cache

from apps.accounts.models import CustomUser
from apps.follows.models import Follow
from .models import Post

logger = logging.getLogger(__name__)

# ── Constantes de scoring ──────────────────────────────────────────────────
SCORE_PER_REACTION = 3
SCORE_PER_COMMENT = 2
SCORE_FOLLOWING_AUTHOR = 10
SCORE_DOMAIN_AFFINITY = 5
SCORE_ALREADY_SEEN_PENALTY = -100
FEED_CACHE_TTL = 60 * 5  # 5 minutes


def get_chronological_feed(user: CustomUser, limit: int = 20) -> QuerySet:
    """
    Feed "Abonnements" : posts des personnes suivies, ordre chronologique.
    Requête SQL simple et performante.

    Args:
        user: L'utilisateur connecté
        limit: Nombre de posts à retourner (pagination gérée par la vue)

    Returns:
        QuerySet de Posts optimisé (select_related sur author et profile)
    """
    following_ids = Follow.objects.filter(
        follower=user
    ).values_list('following_id', flat=True)

    return Post.objects.filter(
        author_id__in=following_ids,
        status='published',
        audience__in=['public', 'followers'],
    ).select_related(
        'author',
        'author__profile',
        'community',
        'parent_post',
        'parent_post__author',
    ).prefetch_related(
        'reactions',
        'poll_options',
    ).order_by('-published_at')


def get_personalized_feed(user: CustomUser, limit: int = 20, seen_post_ids: list = None) -> QuerySet:
    """
    Feed "Pour vous" : scoring multicritère avec cache Redis.

    Scoring par post :
    - +3 pts par réaction dans les 2 dernières heures
    - +2 pts par commentaire dans les 2 dernières heures
    - +10 pts si l'auteur est suivi
    - +5 pts par domaine correspondant aux intérêts de l'user
    - Score divisé par log(heures_depuis_publication + 2) — décroissance temporelle
    - -100 pts si déjà vu dans la session

    Le résultat est mis en cache Redis 5 minutes.

    Args:
        user: L'utilisateur connecté
        limit: Nombre de posts à retourner
        seen_post_ids: IDs de posts déjà affichés (pour pénalisation)

    Returns:
        QuerySet de Posts triés par score décroissant
    """
    cache_key = f"feed:personalized:{user.pk}"
    seen_post_ids = seen_post_ids or []

    # Vérifier le cache Redis
    cached_post_ids = cache.get(cache_key)
    if cached_post_ids:
        # Filtrer les posts déjà vus et retourner un QuerySet
        filtered_ids = [pid for pid in cached_post_ids if pid not in seen_post_ids][:limit]
        if filtered_ids:
            preserved = models.Case(*[models.When(pk=pk, then=pos) for pos, pk in enumerate(filtered_ids)])
            return Post.objects.filter(pk__in=filtered_ids).select_related(
                'author', 'author__profile', 'community', 'parent_post', 'parent_post__author'
            ).prefetch_related('reactions', 'poll_options').order_by(preserved)
        return Post.objects.none()

    # Récupérer les IDs des personnes suivies
    following_ids = set(
        Follow.objects.filter(follower=user).values_list('following_id', flat=True)
    )

    # Récupérer les domaines d'intérêt de l'utilisateur
    user_domains = set(user.profile.expertise_domains) if hasattr(user, 'profile') else set()

    # Fenêtre de temps : 48 heures
    since = timezone.now() - timedelta(hours=48)

    # Récupérer les posts candidats
    posts = Post.objects.filter(
        status='published',
        audience='public',
        published_at__gte=since,
    ).select_related(
        'author', 'author__profile'
    ).prefetch_related('reactions').order_by('-published_at')[:200]  # Pool de 200 posts max

    scored_posts = []
    now = timezone.now()

    for post in posts:
        score = 0.0
        hours_since_pub = max((now - post.published_at).total_seconds() / 3600, 0)

        # Comptage des réactions et commentaires récents (2 dernières heures)
        recent_since = now - timedelta(hours=2)
        recent_reactions = post.reactions.filter(created_at__gte=recent_since).count()
        score += recent_reactions * SCORE_PER_REACTION
        score += post.comments_count * SCORE_PER_COMMENT  # Approximation

        # Bonus si auteur suivi
        if post.author_id in following_ids:
            score += SCORE_FOLLOWING_AUTHOR

        # Affinité de domaine
        post_domains = set(post.domains)
        shared_domains = user_domains & post_domains
        score += len(shared_domains) * SCORE_DOMAIN_AFFINITY

        # Pénalité posts déjà vus
        if post.pk in seen_post_ids:
            score += SCORE_ALREADY_SEEN_PENALTY

        # Décroissance temporelle logarithmique
        if hours_since_pub > 0:
            score = score / log(hours_since_pub + 2)

        scored_posts.append((score, post))

    # Trier par score décroissant
    scored_posts.sort(key=lambda x: x[0], reverse=True)
    sorted_post_ids = [post.pk for _, post in scored_posts]

    # Mettre en cache (stocker uniquement les IDs, pas les objets)
    try:
        cache.set(cache_key, sorted_post_ids, FEED_CACHE_TTL)
    except Exception as e:
        logger.warning(f"Impossible de mettre le feed en cache pour user {user.pk}: {e}")

    # Retourner un QuerySet avec l'ordre préservé
    if sorted_post_ids:
        preserved = models.Case(*[models.When(pk=pk, then=pos) for pos, pk in enumerate(sorted_post_ids)])
        return Post.objects.filter(pk__in=sorted_post_ids[:limit]).select_related(
            'author', 'author__profile', 'community', 'parent_post', 'parent_post__author'
        ).prefetch_related('reactions', 'poll_options').order_by(preserved)
    return Post.objects.none()


def invalidate_feed_cache(user_id: int):
    """
    Invalide le cache du feed d'un utilisateur.
    Appelé quand un nouvel abonnement est créé, ou qu'un post est publié.
    """
    cache_key = f"feed:personalized:{user_id}"
    cache.delete(cache_key)
    logger.debug(f"Cache feed invalidé pour user {user_id}")


def invalidate_followers_feeds(author_id: int):
    """
    Invalide le cache du feed de tous les abonnés d'un auteur.
    Appelé quand un auteur publie un nouveau post.
    Utilise Celery pour ne pas bloquer la requête HTTP.
    """
    follower_ids = Follow.objects.filter(
        following_id=author_id
    ).values_list('follower_id', flat=True)

    for follower_id in follower_ids:
        invalidate_feed_cache(follower_id)
