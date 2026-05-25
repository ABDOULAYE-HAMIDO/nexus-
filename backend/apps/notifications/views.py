from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from .models import Notification, NotificationSettings
from .serializers import NotificationSerializer, NotificationSettingsSerializer


class NotificationPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = NotificationPagination

    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user)


class MarkReadView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    def update(self, request, *args, **kwargs):
        Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True, read_at=timezone.now())
        return Response(status=status.HTTP_200_OK)


class MarkSingleNotificationReadView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    def update(self, request, *args, **kwargs):
        Notification.objects.filter(pk=kwargs['pk'], recipient=request.user).update(is_read=True, read_at=timezone.now())
        return Response(status=status.HTTP_200_OK)


class NotificationSettingsView(generics.GenericAPIView):
    serializer_class = NotificationSettingsSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        settings, _ = NotificationSettings.objects.get_or_create(user=self.request.user)
        return settings

    def get(self, request):
        serializer = self.get_serializer(self.get_object())
        return Response(serializer.data)

    def patch(self, request):
        serializer = self.get_serializer(self.get_object(), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
