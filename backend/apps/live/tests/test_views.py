from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from ..models import LiveStream

User = get_user_model()


@override_settings(
    CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}},
    RATELIMIT_ENABLED=False,
)
class LiveAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='live@test.com', username='livetester', password='pass')
        self.stream = LiveStream.objects.create(
            streamer=self.user, title='Test Stream', status='pending',
            audience='PUBLIC'
        )

    def test_list_streams(self):
        response = self.client.get('/api/v1/live/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('id', str(response.data))

    def test_get_stream_detail(self):
        response = self.client.get(f'/api/v1/live/{self.stream.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Test Stream')

    def test_create_stream_authenticated(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post('/api/v1/live/create/', {
            'title': 'New Stream', 'audience': 'PUBLIC',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_stream_unauthenticated(self):
        response = self.client.post('/api/v1/live/create/', {
            'title': 'New Stream', 'audience': 'PUBLIC',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_start_stream(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(f'/api/v1/live/{self.stream.id}/start/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.stream.refresh_from_db()
        self.assertEqual(self.stream.status, 'live')

    def test_end_stream(self):
        self.client.force_authenticate(user=self.user)
        self.stream.status = 'live'
        self.stream.save()
        response = self.client.post(f'/api/v1/live/{self.stream.id}/end/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.stream.refresh_from_db()
        self.assertEqual(self.stream.status, 'ended')
