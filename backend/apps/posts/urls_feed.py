from django.urls import path
from . import views

urlpatterns = [
    path('', views.PersonalizedFeedView.as_view(), name='feed_default'),
    path('following/', views.FollowingFeedView.as_view(), name='feed_following'),
    path('personalized/', views.PersonalizedFeedView.as_view(), name='feed_personalized'),
    path('explore/', views.ExploreFeedView.as_view(), name='feed_explore'),
]
