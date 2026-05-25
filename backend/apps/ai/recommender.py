import numpy as np
from django.core.cache import cache
from apps.follows.models import Follow

def get_recommendations(user_id, limit=20):
    cache_key = f'reco:users:{user_id}'
    cached = cache.get(cache_key)
    if cached:
        return cached
    # Simple collaborative filtering: find users with same followings
    following_ids = set(Follow.objects.filter(follower_id=user_id).values_list('following_id', flat=True))
    similar_users = Follow.objects.filter(following_id__in=following_ids).exclude(follower_id=user_id).values_list('follower_id', flat=True)
    from collections import Counter
    scored = Counter(similar_users)
    recommendations = [uid for uid, _ in scored.most_common(limit)]
    cache.set(cache_key, recommendations, 3600)
    return recommendations
