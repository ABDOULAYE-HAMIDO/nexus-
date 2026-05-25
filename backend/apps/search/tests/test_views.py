from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework import status
from rest_framework.test import APIClient

from apps.posts.models import Tag

User = get_user_model()


@override_settings(
    CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}},
    RATELIMIT_ENABLED=False,
)
class SearchViewsTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='search@test.com', username='searchuser', password='pass')

    def test_search_requires_auth(self):
        response = self.client.get('/api/v1/search/?q=ai')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_search_rejects_short_queries(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get('/api/v1/search/?q=a')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_trending_searches_returns_list(self):
        Tag.objects.create(name='intelligence', post_count=12)
        self.client.force_authenticate(user=self.user)
        response = self.client.get('/api/v1/search/trending/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)
        self.assertEqual(response.data[0]['tag'], 'intelligence')
