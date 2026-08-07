import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model

User = get_user_model()


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.conv_id   = self.scope['url_route']['kwargs']['conv_id']
        self.room_name = f'chat_{self.conv_id}'

        # Verify user is participant
        user = self.scope.get('user')
        if user is None or not user.is_authenticated:
            await self.close()
            return

        is_participant = await self.check_participant(user, self.conv_id)
        if not is_participant:
            await self.close()
            return

        await self.channel_layer.group_add(self.room_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_name, self.channel_name)

    async def receive(self, text_data):
        data    = json.loads(text_data)
        message = data.get('message', '').strip()
        user    = self.scope['user']

        if not message:
            return

        # Persist to DB
        msg = await self.save_message(user, self.conv_id, message)

        # Broadcast to group
        await self.channel_layer.group_send(
            self.room_name,
            {
                'type':       'chat_message',
                'message':    message,
                'sender':     user.username,
                'message_id': str(msg.id),
                'created_at': msg.created_at.isoformat(),
            }
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'message':    event['message'],
            'sender':     event['sender'],
            'message_id': event['message_id'],
            'created_at': event['created_at'],
        }))

    @database_sync_to_async
    def check_participant(self, user, conv_id):
        from .models import Conversation
        return Conversation.objects.filter(pk=conv_id, participants=user).exists()

    @database_sync_to_async
    def save_message(self, user, conv_id, body):
        from .models import Conversation, Message
        conv = Conversation.objects.get(pk=conv_id)
        msg  = Message.objects.create(conversation=conv, sender=user, body=body)
        conv.save()
        return msg
