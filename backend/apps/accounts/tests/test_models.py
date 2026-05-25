import pytest
from django.contrib.auth import get_user_model
from apps.accounts.models import UserProfile

User = get_user_model()


@pytest.mark.django_db
class TestCustomUser:
    def test_create_user(self):
        user = User.objects.create_user(
            email='test@example.com',
            username='testuser',
            password='TestPass123!'
        )
        assert user.email == 'test@example.com'
        assert user.username == 'testuser'
        assert user.check_password('TestPass123!')
        assert user.is_active is True
        assert user.is_staff is False
        assert user.is_superuser is False

    def test_create_user_without_email_raises(self):
        with pytest.raises(ValueError, match="L'adresse email est obligatoire"):
            User.objects.create_user(email='', username='testuser', password='test')

    def test_create_user_without_username_raises(self):
        with pytest.raises(ValueError, match="Le @username est obligatoire"):
            User.objects.create_user(email='test@test.com', username='', password='test')

    def test_create_superuser(self):
        admin = User.objects.create_superuser(
            email='admin@example.com',
            username='admin',
            password='AdminPass123!'
        )
        assert admin.is_staff is True
        assert admin.is_superuser is True
        assert admin.is_verified is True

    def test_email_unique(self):
        User.objects.create_user(email='same@test.com', username='user1', password='test')
        with pytest.raises(Exception):
            User.objects.create_user(email='same@test.com', username='user2', password='test')

    def test_username_unique(self):
        User.objects.create_user(email='a@test.com', username='same', password='test')
        with pytest.raises(Exception):
            User.objects.create_user(email='b@test.com', username='same', password='test')

    def test_display_name_falls_back_to_username(self):
        user = User.objects.create_user(email='test@test.com', username='noprofile', password='test')
        assert user.display_name == 'noprofile'

    def test_str_representation(self):
        user = User.objects.create_user(email='test@test.com', username='testuser', password='test')
        assert str(user) == 'testuser <test@test.com>'


@pytest.mark.django_db
class TestUserProfile:
    def test_profile_created_automatically(self):
        user = User.objects.create_user(email='test@test.com', username='testuser', password='test')
        assert hasattr(user, 'profile')
        assert user.profile.display_name == ''

    def test_profile_display_name_computed(self):
        user = User.objects.create_user(email='test@test.com', username='testuser', password='test')
        user.profile.first_name = 'Jean'
        user.profile.last_name = 'Dupont'
        user.profile.save()
        assert user.profile.display_name == 'Jean Dupont'

    def test_followers_count_default_zero(self):
        user = User.objects.create_user(email='test@test.com', username='testuser', password='test')
        assert user.profile.followers_count == 0

    def test_totp_disabled_by_default(self):
        user = User.objects.create_user(email='test@test.com', username='testuser', password='test')
        assert user.profile.totp_enabled is False
        assert user.profile.totp_secret == ''

    def test_profile_visibility_default_public(self):
        user = User.objects.create_user(email='test@test.com', username='testuser', password='test')
        assert user.profile.profile_visibility == 'public'
