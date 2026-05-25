from django.urls import path
from . import views

urlpatterns = [
    path('', views.CommunityListView.as_view(), name='community_list'),
    path('create/', views.CreateCommunityView.as_view(), name='community_create'),
    path('<slug:slug>/', views.CommunityDetailView.as_view(), name='community_detail'),
    path('<slug:slug>/join/', views.JoinCommunityView.as_view(), name='community_join'),
    path('<slug:slug>/leave/', views.LeaveCommunityView.as_view(), name='community_leave'),
    path('<slug:slug>/members/', views.CommunityMembersView.as_view(), name='community_members'),
    path('<slug:slug>/update/', views.UpdateCommunityView.as_view(), name='community_update'),
]
