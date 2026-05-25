from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from ..models import Conversation, Message, ConversationParticipant

User = get_user_model()


@override_settings(
    CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}},
    RATELIMIT_ENABLED=False,
)
class MessagingAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user1 = User.objects.create_user(email='a@test.com', username='user_a', password='pass')
        self.user2 = User.objects.create_user(email='b@test.com', username='user_b', password='pass')
        self.conversation = Conversation.objects.create()
        ConversationParticipant.objects.create(conversation=self.conversation, user=self.user1)
        ConversationParticipant.objects.create(conversation=self.conversation, user=self.user2)

    def test_list_conversations(self):
        self.client.force_authenticate(user=self.user1)
        response = self.client.get('/api/v1/messages/conversations/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_conversation(self):
        self.client.force_authenticate(user=self.user1)
        user3 = User.objects.create_user(email='c@test.com', username='user_c', password='pass')
        response = self.client.post('/api/v1/messages/conversations/', {
            'participantIds': [self.user2.id, user3.id],
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_send_message(self):
        self.client.force_authenticate(user=self.user1)
        response = self.client.post(f'/api/v1/messages/conversations/{self.conversation.id}/messages/', {
            'content': 'Hello!',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Message.objects.count(), 1)

    def test_list_messages(self):
        self.client.force_authenticate(user=self.user1)
        response = self.client.get(f'/api/v1/messages/conversations/{self.conversation.id}/messages/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_unauthenticated_blocked(self):
        response = self.client.get('/api/v1/messages/conversations/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_non_participant_cannot_access(self):
        user3 = User.objects.create_user(email='d@test.com', username='user_d', password='pass')
        self.client.force_authenticate(user=user3)
        response = self.client.get(f'/api/v1/messages/conversations/{self.conversation.id}/messages/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
