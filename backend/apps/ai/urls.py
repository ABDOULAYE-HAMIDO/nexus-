from django.urls import path
from . import views

urlpatterns = [
    path('recommendations/users/', views.RecommendedUsersView.as_view(), name='reco_users'),
    path('recommendations/posts/', views.RecommendedPostsView.as_view(), name='reco_posts'),
]
