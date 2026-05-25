import json
import uuid
from datetime import datetime, timezone
from django.db.models import F as models_F
from channels.generic.websocket import AsyncWebsocketConsumer
from asgiref.sync import sync_to_async


class LiveChatConsumer(AsyncWebsocketConsumer):
    def _increment_viewers(self):
        from .models import LiveStream
        LiveStream.objects.filter(pk=self.live_id, status='live').update(viewer_count=models_F('viewer_count') + 1)
        new_count = LiveStream.objects.filter(pk=self.live_id).values_list('viewer_count', flat=True).first() or 0
        return new_count

    def _decrement_viewers(self):
        from .models import LiveStream
        LiveStream.objects.filter(pk=self.live_id, status='live').update(viewer_count=models_F('viewer_count') - 1)

    async def connect(self):
        self.live_id = self.scope['url_route']['kwargs']['live_id']
        self.room_group_name = f'live_{self.live_id}'
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close()
            return
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()
        new_count = await sync_to_async(self._increment_viewers)()
        await self.channel_layer.group_send(self.room_group_name, {
            'type': 'viewer_update',
            'viewer_count': new_count,
        })

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)
        await sync_to_async(self._decrement_viewers)()

    async def receive(self, text_data):
        data = json.loads(text_data)
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            return

        msg_type = data.get('type', 'chat_message')
        is_mod = await sync_to_async(lambda: user.is_staff or user.groups.filter(name='Moderator').exists())()

        if msg_type == 'chat_message':
            content = data.get('content', '').strip()
            if not content:
                return
            profile = getattr(user, 'profile', None)
            avatar_url = profile.avatar.url if profile and profile.avatar else None

            await self.channel_layer.group_send(self.room_group_name, {
                'type': 'chat_message',
                'id': str(uuid.uuid4()),
                'user_id': user.pk,
                'username': user.username,
                'avatar_url': avatar_url,
                'content': content,
                'timestamp': datetime.now(timezone.utc).isoformat(),
                'is_moderator': is_mod,
            })

        elif msg_type == 'reaction':
            reaction_type = data.get('reaction_type', '')
            await self.channel_layer.group_send(self.room_group_name, {
                'type': 'chat_message',
                'id': f'react-{user.pk}-{reaction_type}',
                'user_id': user.pk,
                'username': user.username,
                'avatar_url': None,
                'content': f'🎉 {reaction_type}',
                'timestamp': None,
                'is_moderator': False,
            })

        elif msg_type == 'raise_hand':
            await self.channel_layer.group_send(self.room_group_name, {
                'type': 'chat_message',
                'id': f'hand-{user.pk}',
                'user_id': user.pk,
                'username': user.username,
                'avatar_url': None,
                'content': '✋ A levé la main',
                'timestamp': datetime.now(timezone.utc).isoformat(),
                'is_moderator': False,
            })

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'id': event.get('id', ''),
            'user_id': event.get('user_id', 0),
            'username': event.get('username', ''),
            'avatar_url': event.get('avatar_url'),
            'content': event.get('content', ''),
            'timestamp': event.get('timestamp', ''),
            'is_moderator': event.get('is_moderator', False),
        }))

    async def viewer_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'viewer_count',
            'viewer_count': event['viewer_count'],
        }))


class SignalingConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'signal_{self.room_id}'
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close()
            return
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            return
        signal_type = data.get('type')

        if signal_type in ('offer', 'answer', 'ice-candidate'):
            target = data.get('target')
            group_name = self.room_group_name
            await self.channel_layer.group_send(group_name, {
                'type': 'signal_message',
                'signal_type': signal_type,
                'sender': user.username,
                'sender_id': user.pk,
                'data': data.get('data', {}),
                'target': target,
            })

    async def signal_message(self, event):
        if event.get('target') and event['target'] != self.scope['user'].username:
            return
        await self.send(text_data=json.dumps({
            'type': event['signal_type'],
            'sender': event['sender'],
            'sender_id': event['sender_id'],
            'data': event['data'],
        }))
