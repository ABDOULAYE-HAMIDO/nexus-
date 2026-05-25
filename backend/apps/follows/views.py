from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Follow
from apps.accounts.models import CustomUser
from apps.accounts.serializers import PublicUserSerializer

class FollowToggleView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, user_id):
        target = CustomUser.objects.get(pk=user_id)
        if target == request.user:
            return Response({'error': 'Vous ne pouvez pas vous suivre vous-même'}, status=status.HTTP_400_BAD_REQUEST)
        follow, created = Follow.objects.get_or_create(follower=request.user, following=target)
        if not created:
            follow.delete()
            return Response({'followed': False}, status=status.HTTP_200_OK)
        return Response({'followed': True}, status=status.HTTP_201_CREATED)


class FollowersListView(generics.ListAPIView):
    serializer_class = PublicUserSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        follower_ids = Follow.objects.filter(following_id=self.kwargs['user_id']).values_list('follower_id', flat=True)
        return CustomUser.objects.filter(id__in=follower_ids)


class FollowingListView(generics.ListAPIView):
    serializer_class = PublicUserSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        following_ids = Follow.objects.filter(follower_id=self.kwargs['user_id']).values_list('following_id', flat=True)
        return CustomUser.objects.filter(id__in=following_ids)
