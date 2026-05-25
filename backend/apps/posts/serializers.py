from rest_framework import serializers
from .models import Post, Reaction, PostSave, PollOption, PollVote
from apps.accounts.serializers import PublicUserSerializer
from apps.media.serializers import MediaFileSerializer

class PostSerializer(serializers.ModelSerializer):
    author = PublicUserSerializer(read_only=True)
    reaction_type = serializers.SerializerMethodField()
    saved_by_me = serializers.SerializerMethodField()
    media = MediaFileSerializer(many=True, read_only=True)

    class Meta:
        model = Post
        fields = '__all__'
        read_only_fields = ['author', 'reactions_count', 'comments_count', 'reposts_count', 'saves_count', 'views_count', 'media']

    def get_reaction_type(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            reaction = obj.reactions.filter(user=request.user).first()
            if reaction:
                return reaction.reaction_type
        return None

    def get_saved_by_me(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.saves.filter(user=request.user).exists()
        return False


import re

class CreatePostSerializer(serializers.ModelSerializer):
    media_ids = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)
    poll_options = serializers.ListField(child=serializers.CharField(max_length=100), write_only=True, required=False)
    mentioned_user_ids = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)

    class Meta:
        model = Post
        fields = ['post_type', 'content', 'link_url', 'tags', 'domains', 'audience', 'community', 'scheduled_at', 'event_data', 'debate_positions', 'location', 'media_ids', 'poll_options', 'mentioned_user_ids']

    def validate_post_type(self, value):
        if value not in dict(Post.POST_TYPES):
            raise serializers.ValidationError(f"Type de publication invalide : {value}")
        return value

    def validate(self, attrs):
        post_type = attrs.get('post_type')
        errors = {}

        if post_type == 'link' and not attrs.get('link_url'):
            errors['link_url'] = "L'URL est requise pour le type 'link'."
        if post_type == 'poll' and not attrs.get('poll_options'):
            errors['poll_options'] = "Au moins 2 options de sondage sont requises pour le type 'poll'."
        if post_type == 'poll' and attrs.get('poll_options') and len(attrs['poll_options']) < 2:
            errors['poll_options'] = "Au moins 2 options de sondage sont requises."
        if post_type in ('photo', 'video') and not attrs.get('media_ids'):
            errors['media_ids'] = f"Au moins un fichier média est requis pour le type '{post_type}'."
        if post_type == 'event' and not attrs.get('event_data'):
            errors['event_data'] = "Les données de l'événement sont requises pour le type 'event'."
        if post_type == 'debate' and not attrs.get('debate_positions'):
            errors['debate_positions'] = "Les positions 'pour' et 'contre' sont requises pour le type 'debate'."

        if errors:
            raise serializers.ValidationError(errors)

        return attrs

    def create(self, validated_data):
        poll_options_data = validated_data.pop('poll_options', [])
        media_ids = validated_data.pop('media_ids', [])
        mentioned_user_ids = validated_data.pop('mentioned_user_ids', [])

        content = validated_data.get('content', '')

        # Parse inline #hashtags and merge with explicit tags
        inline_tags = set(re.findall(r'#(\w+)', content))
        explicit_tags = set(validated_data.get('tags', []))
        validated_data['tags'] = list(inline_tags | explicit_tags)

        # Parse inline @mentions and merge with explicit mentioned_user_ids
        inline_usernames = set(re.findall(r'@(\w+)', content))
        if inline_usernames:
            from apps.accounts.models import CustomUser
            inline_user_ids = set(
                CustomUser.objects.filter(username__in=inline_usernames).values_list('id', flat=True)
            )
            mentioned_user_ids = list(set(mentioned_user_ids) | inline_user_ids)

        post = super().create(validated_data)

        if poll_options_data:
            from .models import PollOption
            for i, text in enumerate(poll_options_data):
                PollOption.objects.create(post=post, text=text, order=i)

        if media_ids:
            from apps.media.models import MediaFile
            media_files = MediaFile.objects.filter(id__in=media_ids, uploader=post.author)
            post.media.set(media_files)

        if mentioned_user_ids:
            from apps.accounts.models import CustomUser
            mentioned_users = CustomUser.objects.filter(id__in=mentioned_user_ids)
            post.mentioned_users.set(mentioned_users)

        return post


class ReactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reaction
        fields = ['id', 'reaction_type', 'post', 'user', 'created_at']
        read_only_fields = ['user', 'post', 'created_at']
