from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q
from django.contrib.auth import get_user_model
from .models import Connection
from .serializers import ConnectionSerializer, SendConnectionSerializer, RespondConnectionSerializer

User = get_user_model()


class MyConnectionsView(generics.ListAPIView):
    serializer_class = ConnectionSerializer

    def get_queryset(self):
        user = self.request.user
        return Connection.objects.filter(
            Q(sender=user) | Q(receiver=user),
            status='accepted'
        )


class SendConnectionView(APIView):
    def post(self, request):
        serializer = SendConnectionSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        conn = serializer.save()
        # Create notification
        from apps.notifications.models import Notification
        Notification.objects.create(
            recipient=conn.receiver,
            actor=request.user,
            notif_type='connection_request',
            message=f'{request.user.username} sent you a connection request.',
        )
        return Response(ConnectionSerializer(conn).data, status=status.HTTP_201_CREATED)


class PendingConnectionsView(generics.ListAPIView):
    serializer_class = ConnectionSerializer

    def get_queryset(self):
        return Connection.objects.filter(receiver=self.request.user, status='pending')


class RespondConnectionView(APIView):
    def patch(self, request, pk):
        try:
            conn = Connection.objects.get(pk=pk, receiver=request.user, status='pending')
        except Connection.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = RespondConnectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        action = serializer.validated_data['action']
        conn.status = 'accepted' if action == 'accept' else 'rejected'
        conn.save()
        # Notify sender
        from apps.notifications.models import Notification
        Notification.objects.create(
            recipient=conn.sender,
            actor=request.user,
            notif_type=f'connection_{conn.status}',
            message=f'{request.user.username} {conn.status} your connection request.',
        )
        return Response(ConnectionSerializer(conn).data)


class WithdrawConnectionView(APIView):
    def delete(self, request, pk):
        try:
            conn = Connection.objects.get(
                Q(sender=request.user) | Q(receiver=request.user),
                pk=pk
            )
        except Connection.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        conn.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ConnectionStatusView(APIView):
    def get(self, request, user_id):
        try:
            other = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=404)
        conn = Connection.objects.filter(
            Q(sender=request.user, receiver=other) |
            Q(sender=other, receiver=request.user)
        ).first()
        if not conn:
            return Response({'status': 'none'})
        return Response({'status': conn.status, 'id': conn.pk})
