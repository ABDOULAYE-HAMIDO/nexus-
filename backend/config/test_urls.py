from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('health/', include('core.urls')),
    path('api/v1/auth/', include('apps.accounts.urls')),
    path('api/v1/posts/', include('apps.posts.urls')),
    path('api/v1/feed/', include('apps.posts.urls_feed')),
    path('api/v1/comments/', include('apps.comments.urls')),
    path('api/v1/messages/', include('apps.messaging.urls')),
    path('api/v1/notifications/', include('apps.notifications.urls')),
    path('api/v1/communities/', include('apps.communities.urls')),
    path('api/v1/media/', include('apps.media.urls')),
    path('api/v1/live/', include('apps.live.urls')),
    path('api/v1/opportunities/', include('apps.opportunities.urls')),
    path('api/v1/premium/', include('apps.premium.urls')),
    path('api/v1/search/', include('apps.search.urls')),
    path('api/v1/profiles/', include('apps.accounts.urls_profiles')),
    path('api/v1/academy/', include('apps.academy.urls')),
    path('api/v1/moderation/', include('apps.moderation.urls')),
]
