from rest_framework import serializers
from .models import Comment, CommentLike

class CommentSerializer(serializers.ModelSerializer):
    author_username = serializers.SerializerMethodField()
    author_avatar = serializers.SerializerMethodField()
    is_expert = serializers.SerializerMethodField()
    is_liked_by_me = serializers.SerializerMethodField()
    replies_count = serializers.SerializerMethodField()
    replies = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'post', 'author', 'author_username', 'author_avatar', 'is_expert', 'parent', 'content', 'image', 'likes_count', 'replies_count', 'replies', 'is_liked_by_me', 'created_at', 'updated_at']
        read_only_fields = ['author', 'post', 'likes_count']

    def get_author_username(self, obj):
        return obj.author.username

    def get_author_avatar(self, obj):
        try:
            return obj.author.profile.avatar.url if obj.author.profile.avatar else None
        except:
            return None

    def get_is_expert(self, obj):
        try:
            author_domains = obj.author.profile.expertise_domains
            post_domains = getattr(obj.post, 'domains', [])
            if author_domains and post_domains:
                return any(d in post_domains for d in author_domains)
        except Exception:
            pass
        return False

    def get_replies_count(self, obj):
        return Comment.objects.filter(parent=obj).count()

    def get_replies(self, obj):
        replies = obj.replies.all()[:3]
        return CommentSerializer(replies, many=True, context=self.context).data

    def get_is_liked_by_me(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return CommentLike.objects.filter(comment=obj, user=request.user).exists()
        return False
