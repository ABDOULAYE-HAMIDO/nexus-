import pytest
from django.contrib.auth import get_user_model
from apps.messaging.models import Conversation, Message

User = get_user_model()


@pytest.mark.django_db
class TestMessaging:
    def setup_method(self):
        self.user1 = User.objects.create_user(email='u1@test.com', username='user1', password='test')
        self.user2 = User.objects.create_user(email='u2@test.com', username='user2', password='test')

    def test_create_conversation(self):
        conv = Conversation.objects.create(conversation_type='direct', created_by=self.user1)
        conv.participants.create(user=self.user1)
        conv.participants.create(user=self.user2)
        assert conv.participants.count() == 2

    def test_send_message(self):
        conv = Conversation.objects.create(conversation_type='direct', created_by=self.user1)
        conv.participants.create(user=self.user1)
        conv.participants.create(user=self.user2)
        msg = Message.objects.create(
            conversation=conv,
            sender=self.user1,
            content='Hello!',
            message_type='text'
        )
        assert msg.content == 'Hello!'
        assert msg.message_type == 'text'

    def test_message_ordering(self):
        conv = Conversation.objects.create(conversation_type='direct', created_by=self.user1)
        conv.participants.create(user=self.user1)
        conv.participants.create(user=self.user2)
        Message.objects.create(conversation=conv, sender=self.user1, content='First', message_type='text')
        Message.objects.create(conversation=conv, sender=self.user1, content='Second', message_type='text')
        messages = conv.messages.all()
        assert messages[0].content == 'First'

    def test_message_str(self):
        conv = Conversation.objects.create(conversation_type='direct', created_by=self.user1)
        conv.participants.create(user=self.user1)
        conv.participants.create(user=self.user2)
        msg = Message.objects.create(conversation=conv, sender=self.user1, content='Test', message_type='text')
        assert 'user1' in str(msg)
