from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .models import Review
from .serializers import ReviewWriteSerializer, ReviewReadSerializer

User = get_user_model()


class ReviewCreateView(APIView):
    def post(self, request):
        serializer = ReviewWriteSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        review = serializer.save()
        # Notify manufacturer
        from apps.notifications.models import Notification
        Notification.objects.create(
            recipient=review.manufacturer,
            actor=request.user,
            notif_type='new_review',
            message=f'{request.user.username} left you a {review.rating}★ review.',
        )
        return Response(ReviewReadSerializer(review).data, status=status.HTTP_201_CREATED)


class ReviewListView(generics.ListAPIView):
    serializer_class   = ReviewReadSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        username = self.kwargs['username']
        try:
            user = User.objects.get(username=username)
            return Review.objects.filter(manufacturer=user)
        except User.DoesNotExist:
            return Review.objects.none()
