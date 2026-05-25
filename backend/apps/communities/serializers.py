from rest_framework import serializers
from django.utils.text import slugify
from .models import Community, Membership


class CommunityListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Community
        fields = ['id', 'name', 'slug', 'description_short', 'description_long', 'avatar', 'banner', 'community_type', 'domains', 'members_count', 'posts_count', 'online_count', 'is_verified', 'created_at']


class CommunityCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Community
        fields = ['name', 'description_short', 'description_long', 'community_type', 'domains', 'avatar', 'banner']

    def validate_name(self, value):
        if Community.objects.filter(name__iexact=value).exists():
            raise serializers.ValidationError('Une communauté avec ce nom existe déjà.')
        return value

    def create(self, validated_data):
        slug = slugify(validated_data['name'])[:110]
        original_slug = slug
        counter = 1
        while Community.objects.filter(slug=slug).exists():
            slug = f"{original_slug}-{counter}"
            counter += 1
        validated_data['slug'] = slug
        return super().create(validated_data)


class CommunityDetailSerializer(serializers.ModelSerializer):
    is_member = serializers.SerializerMethodField()
    is_admin = serializers.SerializerMethodField()
    is_moderator = serializers.SerializerMethodField()
    is_creator = serializers.SerializerMethodField()
    members = serializers.SerializerMethodField()

    class Meta:
        model = Community
        fields = '__all__'

    def get_is_member(self, obj):
        user = self.context['request'].user
        if user.is_authenticated:
            return obj.memberships.filter(user=user, status='active').exists()
        return False

    def get_is_admin(self, obj):
        user = self.context['request'].user
        if user.is_authenticated:
            return obj.memberships.filter(user=user, role__in=['admin', 'creator']).exists()
        return False

    def get_is_moderator(self, obj):
        user = self.context['request'].user
        if user.is_authenticated:
            return obj.memberships.filter(user=user, role='moderator').exists()
        return False

    def get_is_creator(self, obj):
        user = self.context['request'].user
        if user.is_authenticated:
            return obj.memberships.filter(user=user, role='creator').exists()
        return False

    def get_members(self, obj):
        memberships = obj.memberships.filter(status='active').select_related('user')[:50]
        return [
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
