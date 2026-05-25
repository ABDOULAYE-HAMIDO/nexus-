from django.contrib import admin
from .models import CustomUser, UserProfile, DeviceSession

@admin.register(CustomUser)
class CustomUserAdmin(admin.ModelAdmin):
    list_display = ['email', 'username', 'is_active', 'is_premium', 'date_joined']
    search_fields = ['email', 'username']
    list_filter = ['is_active', 'is_premium', 'is_organization']

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'display_name', 'followers_count', 'posts_count']
    search_fields = ['display_name', 'user__username']

@admin.register(DeviceSession)
class DeviceSessionAdmin(admin.ModelAdmin):
    list_display = ['user', 'device_name', 'ip_address', 'is_current', 'last_active']
    list_filter = ['is_current']
    search_fields = ['user__username', 'device_name']
