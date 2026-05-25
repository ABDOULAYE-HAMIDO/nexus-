from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework.test import APIClient
from rest_framework import status
from ..models import Report

User = get_user_model()


@override_settings(
    CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}},
    RATELIMIT_ENABLED=False,
)
class ModerationAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()

        self.user = User.objects.create_user(email='test@test.com', username='testuser', password='pass1234')
        self.moderator = User.objects.create_user(email='mod@test.com', username='moderator', password='pass1234', is_staff=True)

        self.report = Report.objects.create(
            reporter=self.user,
            content_type='post',
            content_id=1,
            reason='spam',
            description='Test report',
        )

    def test_create_report_unauthenticated(self):
        response = self.client.post('/api/v1/moderation/reports/create/', {
            'content_type': 'post', 'content_id': 1, 'reason': 'spam',
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_report_authenticated(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post('/api/v1/moderation/reports/create/', {
            'content_type': 'post', 'content_id': 1, 'reason': 'spam',
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Report.objects.count(), 2)

    def test_list_reports_moderator_only(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get('/api/v1/moderation/reports/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.moderator)
        response = self.client.get('/api/v1/moderation/reports/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)

    def test_review_report(self):
        self.client.force_authenticate(user=self.moderator)
        response = self.client.patch(f'/api/v1/moderation/reports/{self.report.pk}/review/', {
            'status': 'action_taken', 'review_note': 'Contenu supprimé.',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.report.refresh_from_db()
        self.assertEqual(self.report.status, 'action_taken')
        self.assertEqual(self.report.review_note, 'Contenu supprimé.')
        self.assertEqual(self.report.reviewed_by, self.moderator)
