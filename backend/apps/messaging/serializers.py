from rest_framework import serializers
from .models import Conversation, ConversationParticipant, Message, MessageReaction
from apps.accounts.models import CustomUser


class ParticipantUserSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()
    avatar_url = serializers.SerializerMethodField()
    is_online = serializers.SerializerMethodField()
    is_premium = serializers.BooleanField(read_only=True)

    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'display_name', 'avatar_url', 'is_online', 'is_premium']

    def get_display_name(self, obj):
        return getattr(obj.profile, 'display_name', None) or obj.username

    def get_avatar_url(self, obj):
        try:
            return obj.profile.avatar.url if obj.profile.avatar else None
        except Exception:
            return None

    def get_is_online(self, obj):
        last_login = obj.last_login
        if not last_login:
            return False
        from django.utils import timezone
        delta = timezone.now() - last_login
        return delta.total_seconds() < 300


class ConversationSerializer(serializers.ModelSerializer):
    participants = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'conversation_type', 'name', 'avatar', 'participants', 'last_message', 'unread_count', 'created_by', 'created_at', 'updated_at']
        read_only_fields = ['created_by', 'created_at', 'updated_at']

    def get_participants(self, obj):
        users = CustomUser.objects.filter(conversations__conversation=obj)
        return ParticipantUserSerializer(users, many=True).data

    def get_last_message(self, obj):
        if not obj.last_message_text:
            return None
        last_msg = Message.objects.filter(conversation=obj).order_by('-created_at').first()
        return {
            'id': last_msg.pk if last_msg else None,
            'content': obj.last_message_text,
            'sender': obj.last_message_by_id,
            'sender_username': obj.last_message_by.username if obj.last_message_by else None,
            'created_at': (last_msg.created_at.isoformat() if last_msg else obj.last_message_at.isoformat()) if obj.last_message_at else None,
            'is_read': False,
        }

    def get_unread_count(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return 0
        try:
            participant = obj.participants.get(user=request.user)
            return participant.unread_count
        except ConversationParticipant.DoesNotExist:
            return 0


class MessageSerializer(serializers.ModelSerializer):
    sender = ParticipantUserSerializer(read_only=True)
    reactions = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = ['id', 'conversation', 'sender', 'message_type', 'content', 'metadata', 'reply_to', 'is_ephemeral', 'ephemeral_hours', 'is_deleted', 'is_read', 'reactions', 'edited_at', 'created_at']
        read_only_fields = ['conversation', 'sender', 'is_read']

    def get_reactions(self, obj):
        reactions = MessageReaction.objects.filter(message=obj).select_related('user')
        return ReactionSerializer(reactions, many=True).data


class ReactionSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.pk', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = MessageReaction
        fields = ['id', 'user_id', 'username', 'reaction', 'created_at']
        read_only_fields = ['user']
