from django.urls import path
from ..views.users import (
    UserSearchView, SuggestedManufacturersView,
    SuggestedRequirementsView, PublicProfileView,
)

urlpatterns = [
    path('search/',                      UserSearchView.as_view(),              name='user-search'),
    path('suggestions/manufacturers/',   SuggestedManufacturersView.as_view(), name='suggest-manufacturers'),
    path('suggestions/requirements/',    SuggestedRequirementsView.as_view(),  name='suggest-requirements'),
    path('<str:username>/',              PublicProfileView.as_view(),           name='public-profile'),
]
