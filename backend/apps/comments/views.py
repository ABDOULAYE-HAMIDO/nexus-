from django.db import models
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import Comment, CommentLike
from .serializers import CommentSerializer
from .permissions import IsCommentAuthorOrReadOnly

class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsCommentAuthorOrReadOnly]

    def get_queryset(self):
        qs = Comment.objects.all().select_related(
            'author', 'author__profile', 'post'
        )
        if 'post_pk' in self.kwargs:
            qs = qs.filter(post_id=self.kwargs['post_pk'])
        ordering = self.request.query_params.get('ordering', '-created_at')
        if ordering == '-likes_count':
            qs = qs.order_by('-likes_count', '-created_at')
        elif ordering == 'created_at':
            qs = qs.order_by('created_at')
        else:
            qs = qs.order_by('-created_at')
        return qs

    def perform_create(self, serializer):
        serializer.save(author=self.request.user, post_id=self.kwargs['post_pk'])

class LikeCommentView(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, pk=None):
        comment = Comment.objects.get(pk=pk)
        like, created = CommentLike.objects.get_or_create(comment=comment, user=request.user)
        if created:
            Comment.objects.filter(pk=pk).update(likes_count=models.F('likes_count') + 1)
        return Response({'liked': True, 'likes_count': comment.likes_count + 1}, status=status.HTTP_201_CREATED)

    def delete(self, request, pk=None):
        deleted, _ = CommentLike.objects.filter(comment_id=pk, user=request.user).delete()
        if deleted:
            Comment.objects.filter(pk=pk).update(likes_count=models.F('likes_count') - 1)
        return Response(status=status.HTTP_204_NO_CONTENT)
