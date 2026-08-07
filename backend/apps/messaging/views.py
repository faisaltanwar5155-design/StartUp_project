from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Q
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer, StartConversationSerializer

User = get_user_model()


class ConversationListView(generics.ListAPIView):
    serializer_class = ConversationSerializer

    def get_queryset(self):
        return self.request.user.conversations.all()


class StartConversationView(APIView):
    def post(self, request):
        serializer = StartConversationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_id = serializer.validated_data['user_id']
        try:
            other = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({'detail': 'User not found.'}, status=404)
        # Find existing conversation between both users
        existing = Conversation.objects.filter(
            participants=request.user
        ).filter(
            participants=other
        ).first()
        if existing:
            return Response(ConversationSerializer(existing, context={'request': request}).data)
        conv = Conversation.objects.create()
        conv.participants.set([request.user, other])
        return Response(
            ConversationSerializer(conv, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )


class MessageListView(generics.ListAPIView):
    serializer_class = MessageSerializer

    def get_queryset(self):
        conv_id = self.kwargs['conv_id']
        conv    = Conversation.objects.get(pk=conv_id, participants=self.request.user)
        # Mark messages read
        conv.messages.filter(is_read=False).exclude(sender=self.request.user).update(is_read=True)
        return conv.messages.all()


class SendMessageView(APIView):
    def post(self, request, conv_id):
        try:
            conv = Conversation.objects.get(pk=conv_id, participants=request.user)
        except Conversation.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=404)
        body = request.data.get('body', '').strip()
        if not body:
            return Response({'detail': 'Message body required.'}, status=400)
        msg = Message.objects.create(conversation=conv, sender=request.user, body=body)
        conv.save()  # update updated_at
        return Response(MessageSerializer(msg).data, status=status.HTTP_201_CREATED)
