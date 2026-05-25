from django.contrib import admin
from .models import Report


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['id', 'reporter', 'content_type', 'content_id', 'reason', 'status', 'created_at']
    list_filter = ['status', 'reason', 'content_type']
    search_fields = ['reporter__username', 'description']
    readonly_fields = ['reporter', 'content_type', 'content_id', 'reason', 'description', 'created_at']
