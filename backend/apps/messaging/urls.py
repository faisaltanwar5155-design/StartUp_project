from django.urls import path
from .views import (
    ConversationListView, StartConversationView,
    MessageListView, SendMessageView,
)

urlpatterns = [
    path('',                                   ConversationListView.as_view(), name='conversation-list'),
    path('start/',                             StartConversationView.as_view(), name='start-conversation'),
    path('<uuid:conv_id>/messages/',           MessageListView.as_view(),       name='message-list'),
    path('<uuid:conv_id>/messages/send/',      SendMessageView.as_view(),       name='send-message'),
]
