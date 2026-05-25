from rest_framework.permissions import BasePermission

class IsAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        from .models import Membership
        return Membership.objects.filter(community=obj, user=request.user, role__in=['admin', 'creator']).exists()

class IsModerator(BasePermission):
    def has_object_permission(self, request, view, obj):
        from .models import Membership
        return Membership.objects.filter(community=obj, user=request.user, role__in=['moderator', 'admin', 'creator']).exists()

class IsMember(BasePermission):
    def has_object_permission(self, request, view, obj):
        from .models import Membership
        return Membership.objects.filter(community=obj, user=request.user, status='active').exists()

class CanJoin(BasePermission):
    def has_permission(self, request, view):
        from .models import Community
        slug = view.kwargs.get('slug')
        if not slug:
            return True
        community = Community.objects.get(slug=slug)
        return community.community_type in ['public', 'restricted']
