"""
URLs racine du projet NEXUS.
Chaque app Django expose ses propres URLs incluses ici.
"""
from django.conf import settings
from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

# Version de l'API — toujours préfixer par /api/v1/
API_PREFIX = 'api/v1/'


def build_urlpatterns():
    urlpatterns = [
        # Admin Django
        path('admin/', admin.site.urls),

        # Endpoint de santé / observabilité
        path('health/', include('core.urls')),

        # Documentation API (Swagger / ReDoc)
        path(f'{API_PREFIX}schema/', SpectacularAPIView.as_view(), name='schema'),
        path(f'{API_PREFIX}docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
        path(f'{API_PREFIX}redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),

        # APIs des apps NEXUS
        path(f'{API_PREFIX}auth/', include('apps.accounts.urls')),
        path(f'{API_PREFIX}posts/', include('apps.posts.urls')),
        path(f'{API_PREFIX}feed/', include('apps.posts.urls_feed')),
        path(f'{API_PREFIX}comments/', include('apps.comments.urls')),
        # Follows géré via profiles/<username>/follow/ — l'app follows reste pour les signals
        path(f'{API_PREFIX}messages/', include('apps.messaging.urls')),
        path(f'{API_PREFIX}notifications/', include('apps.notifications.urls')),
        path(f'{API_PREFIX}search/', include('apps.search.urls')),
        path(f'{API_PREFIX}communities/', include('apps.communities.urls')),
        path(f'{API_PREFIX}media/', include('apps.media.urls')),
        path(f'{API_PREFIX}live/', include('apps.live.urls')),
        path(f'{API_PREFIX}opportunities/', include('apps.opportunities.urls')),
        path(f'{API_PREFIX}premium/', include('apps.premium.urls')),
        path(f'{API_PREFIX}ai/', include('apps.ai.urls')),
        path(f'{API_PREFIX}profiles/', include('apps.accounts.urls_profiles')),
        path(f'{API_PREFIX}academy/', include('apps.academy.urls')),
        path(f'{API_PREFIX}moderation/', include('apps.moderation.urls')),
    ]

    if not settings.DEBUG:
        urlpatterns.append(path('metrics/', include('django_prometheus.urls')))

    return urlpatterns


urlpatterns = build_urlpatterns()
