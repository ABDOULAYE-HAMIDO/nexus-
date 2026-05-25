from django.contrib import admin
from .models import LiveStream


@admin.register(LiveStream)
class LiveStreamAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'streamer', 'status', 'viewer_count', 'started_at']
    list_filter = ['status']
    search_fields = ['title', 'streamer__username']
