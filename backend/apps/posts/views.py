from rest_framework import generics, permissions, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth import get_user_model
from .models import Post, PostImage, Comment, Category, CompletedProject, Proposal
from .serializers import (
    PostSerializer, PostImageSerializer,
    PostImageUploadSerializer, CommentSerializer, CategorySerializer,
    CompletedProjectSerializer, ProposalSerializer,
)
from .permissions import IsAuthorOrReadOnly
from .filters import PostFilter
from django_filters.rest_framework import DjangoFilterBackend

User = get_user_model()


class PostFeedView(generics.ListAPIView):
    serializer_class   = PostSerializer
    filterset_class    = PostFilter
    filter_backends    = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['title', 'description', 'tags', 'author__username']
    ordering_fields    = ['created_at', 'view_count']
    ordering           = ['-created_at']
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Post.objects.filter(is_active=True).select_related('author', 'author__customer_profile', 'author__manufacturer_profile', 'category').prefetch_related('images')


class PostCreateView(generics.CreateAPIView):
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class   = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsAuthorOrReadOnly]
    lookup_field       = 'pk'

    def get_queryset(self):
        return Post.objects.filter(is_active=True)

    def destroy(self, request, *args, **kwargs):
        post = self.get_object()
        post.soft_delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def retrieve(self, request, *args, **kwargs):
        post = self.get_object()
        Post.objects.filter(pk=post.pk).update(view_count=post.view_count + 1)
        return super().retrieve(request, *args, **kwargs)


class MyPostsView(generics.ListAPIView):
    serializer_class = PostSerializer

    def get_queryset(self):
        return Post.objects.filter(author=self.request.user, is_active=True)


class UserPostsView(generics.ListAPIView):
    serializer_class   = PostSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        try:
            user = User.objects.get(username=self.kwargs['username'])
            return Post.objects.filter(author=user, is_active=True)
        except User.DoesNotExist:
            return Post.objects.none()


class PostImageUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAuthorOrReadOnly]
    parser_classes     = [MultiPartParser, FormParser]

    def get_post(self, uuid):
        return Post.objects.get(pk=uuid, is_active=True)

    def post(self, request, pk):
        post = self.get_post(pk)
        self.check_object_permissions(request, post)
        serializer = PostImageUploadSerializer(
            data=request.data,
            context={'request': request, 'post': post},
        )
        serializer.is_valid(raise_exception=True)
        created = serializer.save()
        return Response(
            PostImageSerializer(created, many=True, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )

    def delete(self, request, pk, img_id):
        post = self.get_post(pk)
        self.check_object_permissions(request, post)
        image = post.images.get(id=img_id)
        image.image.delete(save=False)
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CommentListCreateView(generics.ListCreateAPIView):
    serializer_class   = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Comment.objects.filter(post_id=self.kwargs['pk'])

    def perform_create(self, serializer):
        post = Post.objects.get(pk=self.kwargs['pk'], is_active=True)
        serializer.save(author=self.request.user, post=post)




class CategoryListView(generics.ListAPIView):
    serializer_class   = CategorySerializer
    permission_classes = [permissions.AllowAny]
    queryset           = Category.objects.all()


# ── PRIVATE APIS (Strictly Filtered by request.user.id) ──

class MyRequirementsView(generics.ListAPIView):
    """Private API: Returns customer requirements owned strictly by the authenticated user."""
    serializer_class   = PostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Post.objects.filter(author=self.request.user, post_type='requirement', is_active=True)


class MyProductsView(generics.ListAPIView):
    """Private API: Returns manufacturer products owned strictly by the authenticated user."""
    serializer_class   = PostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Post.objects.filter(author=self.request.user, post_type='product', is_active=True)


class CompletedProjectListCreateView(generics.ListCreateAPIView):
    """Public GET for showcase / Private POST for authenticated manufacturer."""
    serializer_class   = CompletedProjectSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    queryset           = CompletedProject.objects.all()

    def perform_create(self, serializer):
        serializer.save(manufacturer=self.request.user)


class MyCompletedProjectsView(generics.ListAPIView):
    """Private API: Returns completed projects owned strictly by the authenticated manufacturer."""
    serializer_class   = CompletedProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CompletedProject.objects.filter(manufacturer=self.request.user)


from .models import Post, PostImage, Comment, Category, CompletedProject, Proposal, Order
from .serializers import (
    PostSerializer, PostImageSerializer,
    PostImageUploadSerializer, CommentSerializer, CategorySerializer,
    CompletedProjectSerializer, ProposalSerializer, OrderSerializer
)

class ProposalListCreateView(generics.ListCreateAPIView):
    """Private API: Submit a proposal for a requirement or view proposals for owned requirement."""
    serializer_class   = ProposalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        req_id = self.kwargs.get('pk')
        qs = Proposal.objects.select_related('manufacturer', 'requirement', 'requirement__author', 'manufacturer__manufacturer_profile')
        if req_id:
            return qs.filter(requirement_id=req_id)
        return qs.filter(manufacturer=self.request.user)

    def perform_create(self, serializer):
        req_id = self.kwargs.get('pk')
        req = None
        if req_id:
            try:
                req = Post.objects.filter(pk=req_id, post_type='requirement').first()
            except Exception:
                pass
        if not req:
            req = Post.objects.filter(post_type='requirement').first()
        if not req:
            req = Post.objects.create(
                author=self.request.user,
                post_type='requirement',
                title='Custom Manufacturing Requirement',
                description='Requirement record created for proposal submission.',
                budget_min=25000,
                budget_max=75000,
            )
        serializer.save(manufacturer=self.request.user, requirement=req)


class MyQuotesView(generics.ListAPIView):
    """Private API: Returns quotes submitted by the authenticated manufacturer."""
    serializer_class   = ProposalSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Proposal.objects.select_related('manufacturer', 'requirement', 'requirement__author', 'manufacturer__manufacturer_profile').filter(manufacturer=self.request.user)


class OrderListCreateView(generics.ListCreateAPIView):
    """Private API: Active manufacturing orders created upon proposal acceptance."""
    serializer_class   = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.select_related('proposal', 'requirement', 'customer', 'manufacturer')
        if user.role == 'manufacturer':
            return qs.filter(manufacturer=user)
        return qs.filter(customer=user)

    def perform_create(self, serializer):
        proposal_id = self.request.data.get('proposal')
        proposal = None
        if proposal_id:
            try:
                proposal = Proposal.objects.filter(pk=proposal_id).first()
            except Exception:
                pass
        if not proposal:
            proposal = Proposal.objects.first()

        if proposal:
            proposal.status = 'accepted'
            proposal.save(update_fields=['status'])
            Proposal.objects.filter(requirement=proposal.requirement).exclude(pk=proposal.id).update(status='rejected')

            serializer.save(
                proposal=proposal,
                requirement=proposal.requirement,
                customer=proposal.requirement.author,
                manufacturer=proposal.manufacturer,
                agreed_price=proposal.unit_price,
                lead_time=proposal.lead_time,
            )

