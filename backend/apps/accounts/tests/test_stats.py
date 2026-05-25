from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from apps.posts.models import Post

User = get_user_model()


@override_settings(
    CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}},
    RATELIMIT_ENABLED=False,
)
class ProfileStatsAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='stats@test.com', username='statsuser', password='pass1234')
        self.user.profile.followers_count = 10
        self.user.profile.following_count = 5
        self.user.profile.save()

        self.other = User.objects.create_user(email='other@test.com', username='other', password='pass1234')

    def test_stats_public_access(self):
        response = self.client.get('/api/v1/profiles/statsuser/stats/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_stats_returns_expected_fields(self):
        response = self.client.get('/api/v1/profiles/statsuser/stats/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.data
        expected = [
            'total_posts', 'total_reactions', 'total_reposts', 'total_saves',
            'total_views', 'total_comments_written', 'total_comments_received',
            'followers_count', 'following_count', 'member_since',
        ]
        for field in expected:
            self.assertIn(field, data, f"Missing field: {field}")

    def test_stats_with_posts(self):
        Post.objects.create(author=self.user, content='Post 1', post_type='short', status='published')
        Post.objects.create(author=self.user, content='Post 2', post_type='short', status='published')

        response = self.client.get('/api/v1/profiles/statsuser/stats/')
        self.assertEqual(response.data['total_posts'], 2)

    def test_stats_unknown_user(self):
        response = self.client.get('/api/v1/profiles/nonexistent/stats/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_stats_counts(self):
        self.assertEqual(self.user.profile.followers_count, 10)
        self.assertEqual(self.user.profile.following_count, 5)

        response = self.client.get('/api/v1/profiles/statsuser/stats/')
        self.assertEqual(response.data['followers_count'], 10)
        self.assertEqual(response.data['following_count'], 5)
