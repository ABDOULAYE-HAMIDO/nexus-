from django.contrib import admin
from .models import Post, Reaction

@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['id', 'author', 'post_type', 'status', 'published_at']
    list_filter = ['post_type', 'status', 'audience']
    search_fields = ['content', 'author__username']
    date_hierarchy = 'published_at'

@admin.register(Reaction)
class ReactionAdmin(admin.ModelAdmin):
    list_display = ['user', 'post', 'reaction_type', 'created_at']
    list_filter = ['reaction_type']
