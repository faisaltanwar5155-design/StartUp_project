from django.urls import path
from .views import (
    PostFeedView, PostCreateView, PostDetailView, MyPostsView,
    UserPostsView, PostImageUploadView, CommentListCreateView, CategoryListView,
    MyRequirementsView, MyProductsView, CompletedProjectListCreateView,
    MyCompletedProjectsView, ProposalListCreateView, MyQuotesView, OrderListCreateView,
)

urlpatterns = [
    # Public APIs
    path('',                               PostFeedView.as_view(),                   name='post-feed'),
    path('categories/',                    CategoryListView.as_view(),               name='categories'),
    path('user/<str:username>/',           UserPostsView.as_view(),                  name='user-posts'),
    path('projects/',                      CompletedProjectListCreateView.as_view(), name='projects-list-create'),

    # Private APIs (Filtered strictly by request.user.id)
    path('create/',                        PostCreateView.as_view(),                 name='post-create'),
    path('mine/',                          MyPostsView.as_view(),                    name='my-posts'),
    path('my-requirements/',               MyRequirementsView.as_view(),             name='my-requirements'),
    path('my-products/',                   MyProductsView.as_view(),                 name='my-products'),
    path('my-projects/',                   MyCompletedProjectsView.as_view(),        name='my-projects'),
    path('my-quotes/',                     MyQuotesView.as_view(),                   name='my-quotes'),
    path('orders/',                        OrderListCreateView.as_view(),            name='orders'),
    path('<str:pk>/proposals/',           ProposalListCreateView.as_view(),         name='requirement-proposals'),

    # Post Details & Sub-resources
    path('<str:pk>/',                     PostDetailView.as_view(),                 name='post-detail'),
    path('<str:pk>/images/',              PostImageUploadView.as_view(),            name='post-images'),
    path('<str:pk>/images/<int:img_id>/', PostImageUploadView.as_view(),            name='post-image-delete'),
    path('<str:pk>/comments/',            CommentListCreateView.as_view(),          name='post-comments'),
]

