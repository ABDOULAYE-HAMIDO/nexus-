from django.urls import path
from . import views

urlpatterns = [
    path('toggle/<int:user_id>/', views.FollowToggleView.as_view(), name='follow_toggle'),
    path('followers/<int:user_id>/', views.FollowersListView.as_view(), name='followers_list'),
    path('following/<int:user_id>/', views.FollowingListView.as_view(), name='following_list'),
]
