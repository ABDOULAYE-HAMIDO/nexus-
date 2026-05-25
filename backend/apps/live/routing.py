from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/live/(?P<live_id>\d+)/chat/$', consumers.LiveChatConsumer.as_asgi()),
    re_path(r'ws/room/(?P<room_id>\d+)/signal/$', consumers.SignalingConsumer.as_asgi()),
]
