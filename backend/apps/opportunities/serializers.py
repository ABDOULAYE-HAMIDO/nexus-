from rest_framework import serializers
from .models import JobOffer, SavedOffer, JobAlert
from apps.accounts.serializers import PublicUserSerializer

class JobOfferSerializer(serializers.ModelSerializer):
    author = PublicUserSerializer(read_only=True)

    class Meta:
        model = JobOffer
        fields = ['id', 'author', 'offer_type', 'title', 'organization', 'logo', 'description', 'skills_required', 'education_level', 'location', 'remote', 'salary', 'deadline', 'apply_url', 'positions_count', 'is_active', 'views_count', 'applications_count', 'created_at', 'updated_at']
        read_only_fields = ['author', 'views_count', 'applications_count']
