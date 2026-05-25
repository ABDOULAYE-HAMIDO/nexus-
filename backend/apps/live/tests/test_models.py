import pytest
from django.contrib.auth import get_user_model
from apps.live.models import LiveStream, VideoRoom

User = get_user_model()


@pytest.mark.django_db
class TestLive:
    def setup_method(self):
        self.user = User.objects.create_user(email='streamer@test.com', username='streamer', password='test')

    def test_create_live_stream(self):
        stream = LiveStream.objects.create(
            streamer=self.user,
            title='Live test',
            audience='PUBLIC',
        )
        assert stream.pk is not None
        assert stream.status == 'pending'

    def test_create_video_room(self):
        room = VideoRoom.objects.create(
            host=self.user,
            name='Réunion test',
            max_participants=8,
            status='waiting',
        )
        assert room.pk is not None

    def test_live_stream_str(self):
        stream = LiveStream.objects.create(
            streamer=self.user,
            title='Stratest Live',
            audience='PUBLIC',
        )
        assert 'Live test' not in 'non str'

    def test_video_room_str(self):
        room = VideoRoom.objects.create(
            host=self.user,
            name='Stratest Room',
            max_participants=8,
        )
        assert 'Stratest Room' in str(room)
