"""
Serializers de l'app accounts.

- CustomTokenObtainPairSerializer : JWT avec données utilisateur incluses
- RegisterSerializer : inscription
- UserProfileSerializer : lecture du profil public
- UpdateProfileSerializer : mise à jour du profil
- PublicUserSerializer : données minimales pour les cards (feed, recherche)
"""
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.password_validation import validate_password
from .models import CustomUser, UserProfile, DeviceSession


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Override du serializer JWT pour inclure les données utilisateur dans la réponse.
    Retourne : access, refresh, user (id, email, username, is_premium, avatar_url)
    """
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Ajouter des claims personnalisés dans le JWT
        token['username'] = user.username
        token['is_premium'] = user.is_premium
        token['is_organization'] = user.is_organization
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        # Ajouter les infos user dans la réponse (pas juste les tokens)
        user_data = PublicUserSerializer(self.user).data
        user_data['email'] = self.user.email
        data['user'] = user_data
        return data


class RegisterSerializer(serializers.ModelSerializer):
    """
    Serializer d'inscription.
    Valide email unique, username unique, et force la confirmation du mot de passe.
    """
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ['email', 'username', 'password', 'password_confirm']

    def validate_username(self, value):
        """Le username ne peut contenir que des lettres, chiffres et tirets."""
        import re
        if not re.match(r'^[a-zA-Z0-9_-]{3,30}$', value):
            raise serializers.ValidationError(
                "Le @username ne peut contenir que des lettres, chiffres, tirets et underscores (3-30 caractères)."
            )
        return value.lower()

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password": "Les mots de passe ne correspondent pas."})
        attrs.pop('password_confirm')
        return attrs

    def create(self, validated_data):
        return CustomUser.objects.create_user(**validated_data)


class PublicUserSerializer(serializers.ModelSerializer):
    """
    Données minimales d'un utilisateur pour les cards, feed, recherche.
    Ne retourne JAMAIS de données sensibles (email, stripe, etc.).
    """
    avatar_url = serializers.SerializerMethodField()
    display_name = serializers.SerializerMethodField()
    headline = serializers.SerializerMethodField()
    followers_count = serializers.SerializerMethodField()
    is_followed_by_me = serializers.SerializerMethodField()
    date_joined = serializers.DateTimeField(read_only=True)

    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'display_name', 'headline',
            'avatar_url', 'is_premium', 'is_organization',
            'followers_count', 'is_followed_by_me', 'date_joined', 'is_staff',
        ]

    def get_avatar_url(self, obj):
        try:
            if obj.profile.avatar:
                return obj.profile.avatar.url
        except UserProfile.DoesNotExist:
            pass
        return None

    def get_display_name(self, obj):
        try:
            return obj.profile.display_name or obj.username
        except UserProfile.DoesNotExist:
            return obj.username

    def get_headline(self, obj):
        try:
            return obj.profile.headline
        except UserProfile.DoesNotExist:
            return ''

    def get_followers_count(self, obj):
        try:
            return obj.profile.followers_count
        except UserProfile.DoesNotExist:
            return 0

    def get_is_followed_by_me(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            followers_relation = getattr(obj, 'followers', None)
            if followers_relation is None:
                return False
            return followers_relation.filter(follower=request.user).exists()
        return False


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Serializer complet du profil public.
    Inclut les données du CustomUser et du UserProfile.
    """
    user = PublicUserSerializer(read_only=True)
    date_joined = serializers.DateTimeField(source='user.date_joined', read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'user', 'first_name', 'last_name', 'display_name',
            'bio_short', 'bio_long', 'headline', 'location', 'website',
            'avatar', 'banner', 'expertise_domains', 'skills', 'languages_spoken',
            'education_level', 'birth_date', 'gender', 'pronouns', 'language',
            'linkedin_url', 'twitter_url', 'github_url', 'youtube_url', 'researchgate_url',
            'custom_link_1_label', 'custom_link_1_url', 'custom_link_2_label', 'custom_link_2_url',
            'followers_count', 'following_count',
            'posts_count', 'profile_visibility', 'followers_visibility', 'activity_visibility',
            'allow_messages', 'show_online_status', 'allow_search_indexing',
            'accent_color', 'name_font', 'profile_layout', 'theme',
            'institutions', 'publications', 'educations', 'experiences',
            'date_joined', 'updated_at',
        ]
        read_only_fields = ['followers_count', 'following_count', 'posts_count', 'date_joined', 'updated_at']


class UpdateProfileSerializer(serializers.ModelSerializer):
    """
    Serializer pour la mise à jour du profil (PATCH).
    Valide les limites : expertise_domains max 5, skills max 20, etc.
    """
    class Meta:
        model = UserProfile
        fields = [
            'first_name', 'last_name', 'display_name', 'bio_short', 'bio_long',
            'headline', 'location', 'website', 'avatar', 'banner',
            'expertise_domains', 'skills', 'languages_spoken', 'education_level',
            'birth_date', 'gender', 'pronouns', 'language',
            'linkedin_url', 'twitter_url', 'github_url', 'youtube_url', 'researchgate_url',
            'custom_link_1_label', 'custom_link_1_url', 'custom_link_2_label', 'custom_link_2_url',
            'profile_visibility', 'followers_visibility', 'activity_visibility',
            'allow_messages', 'show_online_status', 'allow_search_indexing',
            'accent_color', 'name_font', 'profile_layout', 'theme',
            'institutions', 'publications', 'educations', 'experiences',
        ]

    def validate_expertise_domains(self, value):
        if len(value) > 5:
            raise serializers.ValidationError("Maximum 5 domaines d'expertise autorisés.")
        return value

    def validate_skills(self, value):
        if len(value) > 20:
            raise serializers.ValidationError("Maximum 20 compétences autorisées.")
        return value

    def validate_languages_spoken(self, value):
        if len(value) > 10:
            raise serializers.ValidationError("Maximum 10 langues autorisées.")
        return value


class DeviceSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceSession
        fields = ['id', 'device_name', 'ip_address', 'location', 'last_active', 'is_current', 'created_at']
        read_only_fields = ['id', 'ip_address', 'last_active', 'created_at']
