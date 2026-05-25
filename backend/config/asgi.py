"""
Point d'entrée ASGI.
Route le trafic HTTP vers Django et WebSocket vers Django Channels.
"""
import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

django_asgi_app = get_asgi_application()

# Import des routes WebSocket après que Django soit initialisé
from apps.messaging.routing import websocket_urlpatterns as messaging_ws
from apps.notifications.routing import websocket_urlpatterns as notifications_ws
from apps.live.routing import websocket_urlpatterns as live_ws
from apps.messaging.auth import JWTAuthMiddleware

all_ws_patterns = messaging_ws + notifications_ws + live_ws

application = ProtocolTypeRouter({
    'http': django_asgi_app,

    'websocket': AllowedHostsOriginValidator(
        JWTAuthMiddleware(
            AuthMiddlewareStack(
                URLRouter(all_ws_patterns)
            )
        )
    ),
})
