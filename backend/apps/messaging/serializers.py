from rest_framework import serializers
from .models import Conversation, Message
from apps.users.serializers import UserMiniSerializer


class MessageSerializer(serializers.ModelSerializer):
    sender_info = UserMiniSerializer(source='sender', read_only=True)

    class Meta:
        model  = Message
        fields = ['id', 'sender_info', 'body', 'is_read', 'created_at']
        read_only_fields = ['id', 'sender_info', 'is_read', 'created_at']


class ConversationSerializer(serializers.ModelSerializer):
    participants  = UserMiniSerializer(many=True, read_only=True)
    last_message  = serializers.SerializerMethodField()
    unread_count  = serializers.SerializerMethodField()

    class Meta:
        model  = Conversation
        fields = ['id', 'participants', 'last_message', 'unread_count', 'updated_at']

    def get_last_message(self, obj):
        msg = obj.messages.last()
        return MessageSerializer(msg).data if msg else None

    def get_unread_count(self, obj):
        user = self.context['request'].user
        return obj.messages.filter(is_read=False).exclude(sender=user).count()


class StartConversationSerializer(serializers.Serializer):
    user_id = serializers.UUIDField()
