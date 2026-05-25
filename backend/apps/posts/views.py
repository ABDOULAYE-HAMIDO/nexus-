from django.db import models
from django.utils import timezone
from rest_framework import viewsets, generics, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Post, Reaction, PostSave
from .serializers import PostSerializer, CreatePostSerializer, ReactionSerializer
from .feed import get_chronological_feed, get_personalized_feed
from .permissions import IsAuthorOrReadOnly

class PostViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsAuthorOrReadOnly]

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return CreatePostSerializer
        return PostSerializer

    def get_queryset(self):
        qs = Post.objects.filter(status='published').select_related('author', 'author__profile', 'community')
        post_type = self.request.query_params.get('type')
        if post_type:
            qs = qs.filter(post_type=post_type)
        return qs

    def perform_create(self, serializer):
        status_val = self.request.data.get('status', 'published')
        serializer.save(author=self.request.user, published_at=timezone.now() if status_val == 'published' else None)

    @action(detail=True, methods=['post'])
    def pin(self, request, pk=None):
        post = self.get_object()
        if post.author != request.user:
            return Response({'detail': 'Seul l\'auteur peut épingler un post.'}, status=status.HTTP_403_FORBIDDEN)
        Post.objects.filter(author=request.user).update(is_pinned=False)
        post.is_pinned = True
        post.save(update_fields=['is_pinned'])
        return Response({'status': 'pinned'})

    @action(detail=True, methods=['post'])
    def unpin(self, request, pk=None):
        post = self.get_object()
        if post.author != request.user:
            return Response({'detail': 'Seul l\'auteur peut désépingler un post.'}, status=status.HTTP_403_FORBIDDEN)
        post.is_pinned = False
        post.save(update_fields=['is_pinned'])
        return Response({'status': 'unpinned'})

    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        post = self.get_object()
        if post.author != request.user:
            return Response({'detail': 'Seul l\'auteur peut archiver un post.'}, status=status.HTTP_403_FORBIDDEN)
        post.is_archived = True
        post.status = 'archived'
        post.save(update_fields=['is_archived', 'status'])
        return Response({'status': 'archived'})

    @action(detail=True, methods=['post'])
    def unarchive(self, request, pk=None):
        post = self.get_object()
        if post.author != request.user:
            return Response({'detail': 'Seul l\'auteur peut désarchiver un post.'}, status=status.HTTP_403_FORBIDDEN)
        post.is_archived = False
        post.status = 'published'
        post.published_at = timezone.now()
        post.save(update_fields=['is_archived', 'status', 'published_at'])
        return Response({'status': 'unarchived'})

    @action(detail=True, methods=['post'])
    def repost(self, request, pk=None):
        original = self.get_object()
        content = request.data.get('content', '')
        repost = Post.objects.create(
            author=request.user,
            post_type='short',
            content=content,
            parent_post=original,
            audience=original.audience,
            published_at=timezone.now(),
        )
        return Response(PostSerializer(repost, context={'request': request}).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def schedule(self, request, pk=None):
        post = self.get_object()
        if post.author != request.user:
            return Response({'detail': 'Seul l\'auteur peut planifier un post.'}, status=status.HTTP_403_FORBIDDEN)
        scheduled_at = request.data.get('scheduled_at')
        if not scheduled_at:
            return Response({'scheduled_at': 'Date/heure requise.'}, status=status.HTTP_400_BAD_REQUEST)
        post.scheduled_at = scheduled_at
        post.status = 'scheduled'
        post.save(update_fields=['scheduled_at', 'status'])
        return Response({'status': 'scheduled', 'scheduled_at': scheduled_at})


class FollowingFeedView(generics.ListAPIView):
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return get_chronological_feed(self.request.user)


class PersonalizedFeedView(generics.ListAPIView):
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return get_personalized_feed(self.request.user)


class ExploreFeedView(generics.ListAPIView):
    serializer_class = PostSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Post.objects.filter(status='published', audience='public').select_related(
            'author', 'author__profile'
        ).order_by('-published_at')[:50]


class ReactToPostView(generics.CreateAPIView):
    serializer_class = ReactionSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['post', 'delete', 'options']

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, post_id=self.kwargs['post_pk'])

    def delete(self, request, post_pk):
        Reaction.objects.filter(user=request.user, post_id=post_pk).delete()
        Post.objects.filter(pk=post_pk).update(
            reactions_count=models.F('reactions_count') - 1
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


class UpdateReactionView(generics.UpdateAPIView):
    serializer_class = ReactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return Reaction.objects.get(user=self.request.user, post_id=self.kwargs['post_pk'])


class SavePostView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, post_pk):
        PostSave.objects.get_or_create(user=request.user, post_id=post_pk)
        return Response(status=status.HTTP_201_CREATED)

    def delete(self, request, post_pk):
        PostSave.objects.filter(user=request.user, post_id=post_pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TagAutocompleteView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        query = request.query_params.get('q', '').strip()
        if len(query) < 1:
            return Response([])
        tags = Post.objects.filter(
            tags__icontains=query
        ).values_list('tags', flat=True).distinct()[:20]

        unique_tags = set()
        for tag_list in tags:
            for tag in tag_list:
                if query.lower() in tag.lower():
                    unique_tags.add(tag)
                    if len(unique_tags) >= 10:
                        break
            if len(unique_tags) >= 10:
                break

        return Response(sorted(unique_tags)[:10])
