from rest_framework import serializers
from .models import LiveStream, VideoRoom


class LiveStreamSerializer(serializers.ModelSerializer):
    streamer_username = serializers.SerializerMethodField()
    streamer_display_name = serializers.SerializerMethodField()
    streamer_avatar = serializers.SerializerMethodField()

    class Meta:
        model = LiveStream
        fields = ['id', 'streamer', 'streamer_username', 'streamer_display_name', 'streamer_avatar', 'title', 'description', 'status', 'audience', 'viewer_count', 'replay_url', 'started_at', 'ended_at', 'created_at']
        read_only_fields = ['streamer', 'status', 'viewer_count', 'replay_url', 'started_at', 'ended_at']

    def get_streamer_username(self, obj):
        return obj.streamer.username

    def get_streamer_display_name(self, obj):
        return obj.streamer.display_name

    def get_streamer_avatar(self, obj):
        profile = getattr(obj.streamer, 'profile', None)
        if profile and profile.avatar:
            return profile.avatar.url
        return None


class CreateLiveStreamSerializer(serializers.ModelSerializer):
    class Meta:
        model = LiveStream
        fields = ['title', 'description', 'audience']


class VideoRoomSerializer(serializers.ModelSerializer):
    host_username = serializers.SerializerMethodField()
    participant_count = serializers.SerializerMethodField()

    class Meta:
        model = VideoRoom
        fields = ['id', 'host', 'host_username', 'name', 'description', 'scheduled_at', 'max_participants', 'status', 'participant_count', 'created_at', 'ended_at']
        read_only_fields = ['host', 'status', 'created_at', 'ended_at']

    def get_host_username(self, obj):
        return obj.host.username

    def get_participant_count(self, obj):
        return obj.participants.count()


class CreateVideoRoomSerializer(serializers.ModelSerializer):
    participant_ids = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)

    class Meta:
        model = VideoRoom
        fields = ['name', 'description', 'scheduled_at', 'max_participants', 'participant_ids']

    def create(self, validated_data):
        participant_ids = validated_data.pop('participant_ids', [])
        room = VideoRoom.objects.create(**validated_data)
        if participant_ids:
            from apps.accounts.models import CustomUser
            users = CustomUser.objects.filter(id__in=participant_ids)
            room.participants.add(*users)
        return room
