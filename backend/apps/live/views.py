from django.db import models
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import LiveStream, VideoRoom
from .serializers import LiveStreamSerializer, CreateLiveStreamSerializer, VideoRoomSerializer, CreateVideoRoomSerializer


class LiveStreamListView(generics.ListAPIView):
    serializer_class = LiveStreamSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = LiveStream.objects.all().select_related('streamer', 'streamer__profile')
        status_filter = self.request.query_params.get('status')
        if status_filter in ('pending', 'live', 'ended'):
            qs = qs.filter(status=status_filter)
        audience = self.request.query_params.get('audience')
        if audience in ('PUBLIC', 'FOLLOWERS', 'PRIVATE'):
            qs = qs.filter(audience=audience)
        return qs


class CreateLiveView(generics.CreateAPIView):
    serializer_class = CreateLiveStreamSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(streamer=self.request.user)


class LiveDetailView(generics.RetrieveAPIView):
    queryset = LiveStream.objects.all()
    serializer_class = LiveStreamSerializer
    permission_classes = [permissions.AllowAny]


class StartLiveView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        stream = LiveStream.objects.get(pk=pk, streamer=request.user)
        if stream.status != 'pending':
            return Response({'error': 'Ce live ne peut pas être démarré.'}, status=status.HTTP_400_BAD_REQUEST)
        stream.status = 'live'
        stream.started_at = timezone.now()
        stream.save(update_fields=['status', 'started_at'])
        return Response({'status': 'live'})


class EndLiveView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        stream = LiveStream.objects.get(pk=pk, streamer=request.user)
        if stream.status != 'live':
            return Response({'error': 'Ce live n\'est pas en cours.'}, status=status.HTTP_400_BAD_REQUEST)
        stream.status = 'ended'
        stream.ended_at = timezone.now()
        stream.save(update_fields=['status', 'ended_at'])
        return Response({'status': 'ended'})


class VideoRoomListView(generics.ListAPIView):
    serializer_class = VideoRoomSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return VideoRoom.objects.filter(status='active').select_related('host', 'host__profile')


class CreateVideoRoomView(generics.CreateAPIView):
    serializer_class = CreateVideoRoomSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(host=self.request.user)


class VideoRoomDetailView(generics.RetrieveAPIView):
    queryset = VideoRoom.objects.all()
    serializer_class = VideoRoomSerializer
    permission_classes = [permissions.AllowAny]


class VideoRoomJoinView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        room = VideoRoom.objects.get(pk=pk)
        if room.status not in ('waiting', 'active'):
            return Response({'error': 'Ce salon n\'est pas ouvert.'}, status=status.HTTP_400_BAD_REQUEST)
        if room.max_participants and room.participants.count() >= room.max_participants:
            return Response({'error': 'Salon complet.'}, status=status.HTTP_403_FORBIDDEN)
        room.participants.add(request.user)
        return Response({'status': 'joined'})


class VideoRoomLeaveView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        room = VideoRoom.objects.get(pk=pk)
        room.participants.remove(request.user)
        return Response({'status': 'left'})


class EndVideoRoomView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        room = VideoRoom.objects.get(pk=pk, host=request.user)
        room.status = 'ended'
        room.ended_at = timezone.now()
        room.save(update_fields=['status', 'ended_at'])
        return Response({'status': 'ended'})
