import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone

logger = logging.getLogger(__name__)

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        self.room_group_name = f'chat_{self.conversation_id}'
        self.user = self.scope['user']
        if not await self.is_participant():
            await self.close(code=4003)
            return
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()
        logger.info(f"WebSocket connecté: @{self.user.username} → conversation #{self.conversation_id}")

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            msg_type = data.get('type')
            if msg_type == 'send_message':
                await self.handle_send_message(data)
            elif msg_type == 'typing':
                await self.handle_typing(data)
            elif msg_type == 'mark_read':
                await self.handle_mark_read()
        except json.JSONDecodeError:
            logger.error(f"Message WebSocket non-JSON reçu de @{self.user.username}")
        except Exception as e:
            logger.error(f"Erreur WebSocket: {e}")

    async def handle_send_message(self, data: dict):
        content = data.get('content', '').strip()
        if not content:
            return
        message = await self.save_message(content, data.get('message_type', 'text'))
        message_data = await self.serialize_message(message)
        await self.channel_layer.group_send(self.room_group_name, {
            'type': 'chat_message',
            'message': message_data,
        })

    async def handle_typing(self, data: dict):
        await self.channel_layer.group_send(self.room_group_name, {
            'type': 'typing_indicator',
            'user_id': self.user.pk,
            'username': self.user.username,
            'is_typing': data.get('is_typing', False),
        })

    async def handle_mark_read(self):
        await self.mark_messages_read()

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'message': event['message'],
        }))

    async def typing_indicator(self, event):
        if event['user_id'] != self.user.pk:
            await self.send(text_data=json.dumps({
                'type': 'typing',
                'user_id': event['user_id'],
                'username': event['username'],
                'is_typing': event['is_typing'],
            }))

    @database_sync_to_async
    def is_participant(self) -> bool:
        from .models import ConversationParticipant
        return ConversationParticipant.objects.filter(conversation_id=self.conversation_id, user=self.user).exists()

    @database_sync_to_async
    def save_message(self, content: str, message_type: str = 'text'):
        from .models import Conversation, Message
        message = Message.objects.create(conversation_id=self.conversation_id, sender=self.user, message_type=message_type, content=content)
        Conversation.objects.filter(pk=self.conversation_id).update(last_message_text=content[:200], last_message_at=timezone.now(), last_message_by=self.user)
        from .models import ConversationParticipant
        from django.db.models import F
        ConversationParticipant.objects.filter(conversation_id=self.conversation_id).exclude(user=self.user).exclude(is_muted=True).update(unread_count=F('unread_count') + 1)
        return message

    @database_sync_to_async
    def serialize_message(self, message) -> dict:
        from .serializers import MessageSerializer
        return MessageSerializer(message, context={'request': None}).data

    @database_sync_to_async
    def mark_messages_read(self):
        from .models import ConversationParticipant
        ConversationParticipant.objects.filter(conversation_id=self.conversation_id, user=self.user).update(last_read_at=timezone.now(), unread_count=0)
