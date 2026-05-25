from rest_framework import generics, permissions
from rest_framework.response import Response
from .recommender import get_recommendations
from apps.posts.feed import get_personalized_feed

class RecommendedUsersView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request, *args, **kwargs):
        from apps.accounts.models import CustomUser
        from apps.accounts.serializers import PublicUserSerializer
        user_ids = get_recommendations(request.user.id)
        users = list(CustomUser.objects.filter(id__in=user_ids).select_related('profile'))
        users.sort(key=lambda u: user_ids.index(u.id))
        serializer = PublicUserSerializer(users, many=True, context={'request': request})
        return Response({'results': serializer.data})

class RecommendedPostsView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request, *args, **kwargs):
        from apps.posts.serializers import PostSerializer
        posts = get_personalized_feed(request.user, limit=10)
        serializer = PostSerializer(posts, many=True, context={'request': request})
        return Response({'results': serializer.data})
