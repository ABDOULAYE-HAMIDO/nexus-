from django.urls import path
from . import views

urlpatterns = [
    path('', views.LiveStreamListView.as_view(), name='live_list'),
    path('create/', views.CreateLiveView.as_view(), name='live_create'),
    path('<int:pk>/', views.LiveDetailView.as_view(), name='live_detail'),
    path('<int:pk>/start/', views.StartLiveView.as_view(), name='live_start'),
    path('<int:pk>/end/', views.EndLiveView.as_view(), name='live_end'),
    path('rooms/', views.VideoRoomListView.as_view(), name='room_list'),
    path('rooms/create/', views.CreateVideoRoomView.as_view(), name='room_create'),
    path('rooms/<int:pk>/', views.VideoRoomDetailView.as_view(), name='room_detail'),
    path('rooms/<int:pk>/join/', views.VideoRoomJoinView.as_view(), name='room_join'),
    path('rooms/<int:pk>/leave/', views.VideoRoomLeaveView.as_view(), name='room_leave'),
    path('rooms/<int:pk>/end/', views.EndVideoRoomView.as_view(), name='room_end'),
]
