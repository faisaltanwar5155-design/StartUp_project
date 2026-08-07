from django.urls import path
from .views import (
    MyConnectionsView, SendConnectionView, PendingConnectionsView,
    RespondConnectionView, WithdrawConnectionView, ConnectionStatusView,
)

urlpatterns = [
    path('',                        MyConnectionsView.as_view(),      name='my-connections'),
    path('send/',                   SendConnectionView.as_view(),     name='send-connection'),
    path('pending/',                PendingConnectionsView.as_view(), name='pending-connections'),
    path('<int:pk>/respond/',       RespondConnectionView.as_view(),  name='respond-connection'),
    path('<int:pk>/withdraw/',      WithdrawConnectionView.as_view(), name='withdraw-connection'),
    path('status/<uuid:user_id>/',  ConnectionStatusView.as_view(),   name='connection-status'),
]
