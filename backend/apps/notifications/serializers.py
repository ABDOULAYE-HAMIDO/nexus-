from django.contrib.contenttypes.models import ContentType
from rest_framework import serializers
from .models import Notification, NotificationSettings

class NotificationSerializer(serializers.ModelSerializer):
    actor_username = serializers.SerializerMethodField()
    actor_avatar = serializers.SerializerMethodField()
    target_url = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = ['id', 'recipient', 'actor', 'actor_username', 'actor_avatar', 'notification_type', 'text', 'target_url', 'is_read', 'read_at', 'created_at']
        read_only_fields = ['recipient', 'created_at']

    def get_actor_username(self, obj):
        return obj.actor.username if obj.actor else None

    def get_actor_avatar(self, obj):
        if obj.actor and hasattr(obj.actor, 'profile') and obj.actor.profile.avatar:
            return obj.actor.profile.avatar.url
        return None

    def get_target_url(self, obj):
        if not obj.target:
            return None
        model_map = {
            'post': '/posts/{pk}',
            'comment': '/posts/{post_pk}#comment-{pk}',
            'community': '/communities/{slug}',
            'message': '/messages/{conversation_id}',
        }
        ct = ContentType.objects.get_for_id(obj.content_type_id)
        key = ct.model
        template = model_map.get(key)
        if not template:
            return None
        target = obj.target
        if hasattr(target, 'pk'):
            if key == 'post':
                return template.format(pk=target.pk)
            elif key == 'comment':
                return template.format(post_pk=target.post_id, pk=target.pk)
            elif key == 'community':
                return template.format(slug=target.slug if hasattr(target, 'slug') else target.pk)
            elif key == 'message':
                return template.format(conversation_id=target.conversation_id)
        return None


class NotificationSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationSettings
        exclude = ['user', 'updated_at']
