from rest_framework import serializers
from .models import Notification
from apps.users.serializers import UserMiniSerializer


class NotificationSerializer(serializers.ModelSerializer):
    actor_info = UserMiniSerializer(source='actor', read_only=True)

    class Meta:
        model  = Notification
        fields = ['id', 'actor_info', 'notif_type', 'message', 'is_read', 'data', 'created_at']
        read_only_fields = ['id', 'actor_info', 'notif_type', 'message', 'data', 'created_at']
