from django.urls import path
from . import views

urlpatterns = [
    path('<str:username>/', views.ProfileDetailView.as_view(), name='profile_detail'),
    path('<str:username>/update/', views.ProfileUpdateView.as_view(), name='profile_update'),
    path('<str:username>/follow/', views.FollowUserView.as_view(), name='profile_follow'),
    path('<str:username>/unfollow/', views.UnfollowUserView.as_view(), name='profile_unfollow'),
    path('<str:username>/followers/', views.FollowersListView.as_view(), name='profile_followers'),
    path('<str:username>/following/', views.FollowingListView.as_view(), name='profile_following'),
    path('<str:username>/stats/', views.ProfileStatsView.as_view(), name='profile_stats'),
]
