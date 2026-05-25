"""
Classes de permissions réutilisables dans toutes les apps.
"""
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrReadOnly(BasePermission):
    """
    Autorise la lecture à tout le monde, mais la modification
    seulement au propriétaire de l'objet.
    L'objet doit avoir un attribut `author` ou `user`.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        owner = getattr(obj, 'author', None) or getattr(obj, 'user', None)
        return owner == request.user


class IsPremiumUser(BasePermission):
    """
    Autorise uniquement les utilisateurs avec is_premium=True.
    """
    message = "Cette fonctionnalité est réservée aux membres Premium."

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.is_premium or request.user.is_organization)
        )


class IsOrganizationUser(BasePermission):
    """
    Autorise uniquement les utilisateurs avec is_organization=True.
    """
    message = "Cette fonctionnalité est réservée aux membres Organisation."

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.is_organization
        )


class PremiumFeaturePermission(BasePermission):
    """
    Permission générique pour les features premium.
    Le ViewSet doit définir required_plan = "premium" | "organization" | None.

    Usage dans un ViewSet :
        class MyViewSet(ModelViewSet):
            required_plan = "premium"
            permission_classes = [IsAuthenticated, PremiumFeaturePermission]
    """
    def has_permission(self, request, view):
        required = getattr(view, 'required_plan', None)
        if not required:
            return True
        if required == 'premium':
            return request.user.is_authenticated and (
                request.user.is_premium or request.user.is_organization
            )
        if required == 'organization':
            return request.user.is_authenticated and request.user.is_organization
        return False


class IsModerator(BasePermission):
    """
    Autorise les modérateurs (staff ou membre du groupe 'Moderator').
    """
    message = "Cette action est réservée aux modérateurs."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if request.user.is_staff:
            return True
        return request.user.groups.filter(name='Moderator').exists()
