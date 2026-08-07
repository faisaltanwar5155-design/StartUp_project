from rest_framework import serializers
from .models import Connection
from apps.users.serializers import UserMiniSerializer


class ConnectionSerializer(serializers.ModelSerializer):
    sender_info   = UserMiniSerializer(source='sender',   read_only=True)
    receiver_info = UserMiniSerializer(source='receiver', read_only=True)

    class Meta:
        model  = Connection
        fields = ['id', 'sender', 'receiver', 'sender_info', 'receiver_info', 'status', 'message', 'created_at']
        read_only_fields = ['id', 'sender', 'status', 'created_at']


class SendConnectionSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Connection
        fields = ['receiver', 'message']

    def validate(self, data):
        sender   = self.context['request'].user
        receiver = data['receiver']
        if sender == receiver:
            raise serializers.ValidationError('Cannot connect with yourself.')
        if Connection.objects.filter(sender=sender, receiver=receiver).exists():
            raise serializers.ValidationError('Connection request already sent.')
        return data

    def create(self, validated_data):
        return Connection.objects.create(
            sender=self.context['request'].user,
            **validated_data
        )


class RespondConnectionSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=['accept', 'reject'])
