import pytest
from django.contrib.auth import get_user_model
from apps.premium.models import Subscription

User = get_user_model()


@pytest.mark.django_db
class TestPremium:
    def setup_method(self):
        self.user = User.objects.create_user(email='premium@test.com', username='premiumuser', password='test')

    def test_create_subscription(self):
        sub = Subscription.objects.create(
            user=self.user,
            plan='premium_monthly',
            status='active',
            stripe_subscription_id='sub_test123',
        )
        assert sub.pk is not None
        assert sub.plan == 'premium_monthly'
        assert sub.status == 'active'

    def test_subscription_default_inactive(self):
        sub = Subscription.objects.create(
            user=self.user,
            plan='premium_monthly',
            status='incomplete',
            stripe_subscription_id='sub_test456',
        )
        assert sub.is_active() is False

    def test_subscription_str(self):
        sub = Subscription.objects.create(
            user=self.user,
            plan='premium_monthly',
            status='active',
            stripe_subscription_id='sub_test789',
        )
        assert 'premiumuser' in str(sub)
