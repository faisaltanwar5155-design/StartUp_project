from rest_framework import generics, permissions, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from ..serializers import UserSerializer, UserMiniSerializer
from ..models import ManufacturerProfile

User = get_user_model()


class UserSearchView(generics.ListAPIView):
    serializer_class   = UserMiniSerializer
    filter_backends    = [filters.SearchFilter]
    search_fields      = ['username', 'email']

    def get_queryset(self):
        qs   = User.objects.all()
        role = self.request.query_params.get('role')
        if role:
            qs = qs.filter(role=role)
        return qs


class SuggestedManufacturersView(generics.ListAPIView):
    serializer_class = UserMiniSerializer

    def get_queryset(self):
        return User.objects.filter(role='manufacturer', is_mobile_verified=True).order_by('-created_at')[:10]



class SuggestedRequirementsView(APIView):
    def get(self, request):
        from apps.posts.models import Post
        from apps.posts.serializers import PostSerializer
        posts = Post.objects.filter(post_type='requirement', is_active=True).order_by('-created_at')[:5]
        return Response(PostSerializer(posts, many=True, context={'request': request}).data)


class PublicProfileView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, username):
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=404)
        return Response(UserSerializer(user).data)
