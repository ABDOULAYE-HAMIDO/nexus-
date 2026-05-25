from django.urls import path
from . import views

urlpatterns = [
    path('', views.NotificationListView.as_view(), name='notifications'),
    path('mark-read/', views.MarkReadView.as_view(), name='mark_read'),
    path('<int:pk>/read/', views.MarkSingleNotificationReadView.as_view(), name='notification_read'),
    path('settings/', views.NotificationSettingsView.as_view(), name='notification_settings'),
]
