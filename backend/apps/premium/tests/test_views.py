from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from ..models import Subscription

User = get_user_model()


@override_settings(
    CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}},
    RATELIMIT_ENABLED=False,
    STRIPE_SECRET_KEY='sk_test_placeholder',
    STRIPE_PUBLISHABLE_KEY='pk_test_placeholder',
)
class PremiumAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='prem@test.com', username='premiumuser', password='pass')

    def test_list_plans_unauthenticated(self):
        response = self.client.get('/api/v1/premium/plans/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_cancel_subscription_requires_auth(self):
        response = self.client.post('/api/v1/premium/subscription/cancel/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_checkout_requires_auth(self):
        response = self.client.post('/api/v1/premium/checkout/', {'plan': 'premium_monthly'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_invoices_requires_auth(self):
        response = self.client.get('/api/v1/premium/invoices/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_payment_methods_requires_auth(self):
        response = self.client.get('/api/v1/premium/payment-methods/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
