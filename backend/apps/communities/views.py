from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Community, Membership
from .serializers import CommunityListSerializer, CommunityCreateSerializer, CommunityDetailSerializer


class CommunityListView(generics.ListAPIView):
    serializer_class = CommunityListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Community.objects.filter(community_type__in=['public', 'official'])
        return qs


class CreateCommunityView(generics.CreateAPIView):
    serializer_class = CommunityCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        community = serializer.save(created_by=self.request.user)
        Membership.objects.create(user=self.request.user, community=community, role='creator', status='active')


class CommunityDetailView(generics.RetrieveAPIView):
    serializer_class = CommunityDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return Community.objects.all()


class JoinCommunityView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, slug):
        community = Community.objects.get(slug=slug)
        if community.community_type == 'private':
            return Response({'detail': 'Cette communauté est privée. Vous devez être invité.'}, status=status.HTTP_403_FORBIDDEN)
        membership, created = Membership.objects.get_or_create(
            user=request.user, community=community,
            defaults={'role': 'member', 'status': 'active' if community.community_type != 'restricted' else 'pending'}
        )
        if not created and membership.status == 'banned':
            membership.status = 'active' if community.community_type != 'restricted' else 'pending'
            membership.save(update_fields=['status'])
        return Response({'status': membership.status}, status=status.HTTP_200_OK)


class LeaveCommunityView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, slug):
        community = Community.objects.get(slug=slug)
        Membership.objects.filter(user=request.user, community=community, status='active').delete()
        return Response(status=status.HTTP_200_OK)


class CommunityMembersView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        community = Community.objects.get(slug=slug)
        memberships = community.memberships.filter(status='active').select_related('user')[:50]
        data = [
            {
                'id': m.user.id,
                'username': m.user.username,
                'display_name': m.user.display_name,
                'avatar_url': m.user.profile.avatar.url if hasattr(m.user, 'profile') and m.user.profile.avatar else None,
                'role': m.role,
                'joined_at': m.joined_at,
            }
            for m in memberships
        ]
        return Response(data)


class UpdateCommunityView(generics.UpdateAPIView):
    serializer_class = CommunityCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'slug'

    def get_queryset(self):
        return Community.objects.all()

    def perform_update(self, serializer):
        community = self.get_object()
        if not community.memberships.filter(user=self.request.user, role__in=['admin', 'creator']).exists():
            self.permission_denied(self.request)
        serializer.save()
