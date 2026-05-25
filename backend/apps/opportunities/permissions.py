from rest_framework.permissions import BasePermission

class IsOfferOwnerOrReadOnly(BasePermission):
    def has_object_permission(self, request, view, obj):
        from rest_framework.permissions import SAFE_METHODS
        if request.method in SAFE_METHODS:
            return True
        return obj.author == request.user

class CanApply(BasePermission):
    message = "Vous avez déjà postulé à cette offre."
    def has_permission(self, request, view):
        from .models import Application
        offer_id = view.kwargs.get('pk')
        if offer_id and Application.objects.filter(applicant=request.user, offer_id=offer_id).exists():
            return False
        return True
