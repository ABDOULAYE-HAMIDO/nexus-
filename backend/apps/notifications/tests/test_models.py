import pytest
from django.contrib.auth import get_user_model
from apps.notifications.models import Notification, NotificationSettings

User = get_user_model()


@pytest.mark.django_db
class TestNotifications:
    def setup_method(self):
        self.user = User.objects.create_user(email='notif@test.com', username='notifuser', password='test')
        self.actor = User.objects.create_user(email='actor@test.com', username='actor', password='test')

    def test_create_notification(self):
        notif = Notification.objects.create(
            recipient=self.user,
            actor=self.actor,
            notification_type='follow',
        )
        assert notif.pk is not None
        assert notif.is_read is False

    def test_notification_default_unread(self):
        notif = Notification.objects.create(
            recipient=self.user,
            actor=self.actor,
            notification_type='follow',
        )
        assert notif.is_read is False

    def test_notification_settings_default(self):
        settings = NotificationSettings.objects.create(user=self.user)
        assert settings.email_digest == 'daily'

    def test_notification_types(self):
        for ntype in ['follow', 'like', 'comment', 'mention', 'message', 'system']:
            notif = Notification.objects.create(
                recipient=self.user,
                actor=self.actor,
                notification_type=ntype,
            )
            assert notif.notification_type == ntype

    def test_notification_str(self):
        notif = Notification.objects.create(
            recipient=self.user,
            actor=self.actor,
            notification_type='follow',
        )
        assert 'notifuser' in str(notif)
