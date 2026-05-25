from django.db import models
from rest_framework import generics, permissions, serializers, status
from rest_framework.response import Response
from .models import JobOffer, Application, SavedOffer, JobAlert


class JobOfferListSerializer(serializers.ModelSerializer):
    author_username = serializers.SerializerMethodField()

    class Meta:
        model = JobOffer
        fields = ['id', 'author', 'offer_type', 'title', 'organization', 'logo', 'description', 'location', 'remote', 'salary', 'skills_required', 'education_level', 'apply_url', 'deadline', 'positions_count', 'applications_count', 'views_count', 'is_active', 'created_at', 'updated_at', 'author_username']
        read_only_fields = ['author']

    def get_author_username(self, obj):
        return obj.author.username


class JobOfferDetailSerializer(serializers.ModelSerializer):
    author_username = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = JobOffer
        fields = '__all__'

    def get_author_username(self, obj):
        return obj.author.username

    def get_is_saved(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.saved_by.filter(user=request.user).exists()
        return False


class JobOfferCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobOffer
        fields = ['offer_type', 'title', 'organization', 'logo', 'description', 'skills_required', 'education_level', 'location', 'remote', 'salary', 'deadline', 'apply_url', 'positions_count']


class ApplicationSerializer(serializers.ModelSerializer):
    offer_title = serializers.SerializerMethodField()
    applicant_username = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = ['id', 'offer', 'offer_title', 'applicant', 'applicant_username', 'cover_letter', 'cv_url', 'portfolio_url', 'status', 'created_at']
        read_only_fields = ['applicant', 'status', 'created_at']

    def get_offer_title(self, obj):
        return obj.offer.title

    def get_applicant_username(self, obj):
        return obj.applicant.username


class JobAlertSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobAlert
        fields = ['id', 'keywords', 'offer_types', 'location', 'remote_only', 'is_active', 'created_at']
        read_only_fields = ['created_at']


class SavedOfferSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedOffer
        fields = ['id', 'offer', 'created_at']
        read_only_fields = ['created_at']


class JobOfferListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return JobOfferCreateSerializer
        return JobOfferListSerializer

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def get_queryset(self):
        qs = JobOffer.objects.filter(is_active=True).select_related('author', 'author__profile')
        offer_type = self.request.query_params.get('type')
        remote = self.request.query_params.get('remote')
        location = self.request.query_params.get('location')
        similar_to = self.request.query_params.get('similar_to')
        if similar_to:
            try:
                ref = JobOffer.objects.get(pk=similar_to)
                qs = qs.filter(offer_type=ref.offer_type).exclude(pk=ref.pk)
            except JobOffer.DoesNotExist:
                pass
        if offer_type:
            qs = qs.filter(offer_type=offer_type)
        if remote:
            qs = qs.filter(remote=remote)
        if location:
            qs = qs.filter(location__icontains=location)
        return qs


class JobOfferDetailView(generics.RetrieveAPIView):
    serializer_class = JobOfferDetailSerializer
    permission_classes = [permissions.AllowAny]
    queryset = JobOffer.objects.all()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        JobOffer.objects.filter(pk=instance.pk).update(views_count=models.F('views_count') + 1)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class ApplyToOfferView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer(self, *args, **kwargs):
        class ApplyInputSerializer(serializers.Serializer):
            cover_letter = serializers.CharField(max_length=3000, required=False)
            cv_url = serializers.URLField(required=False)
            portfolio_url = serializers.URLField(required=False)
        return ApplyInputSerializer(*args, **kwargs)

    def create(self, request, pk):
        offer = JobOffer.objects.get(pk=pk)
        _, created = Application.objects.get_or_create(
            offer=offer, applicant=request.user,
            defaults={
                'cover_letter': request.data.get('cover_letter', ''),
                'cv_url': request.data.get('cv_url', ''),
                'portfolio_url': request.data.get('portfolio_url', ''),
            }
        )
        if created:
            JobOffer.objects.filter(pk=pk).update(applications_count=models.F('applications_count') + 1)
        return Response(status=status.HTTP_201_CREATED)


class MyApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Application.objects.filter(applicant=self.request.user).select_related('offer')


class SavedOfferView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        offer = JobOffer.objects.get(pk=pk)
        SavedOffer.objects.get_or_create(user=request.user, offer=offer)
        return Response(status=status.HTTP_201_CREATED)

    def delete(self, request, pk):
        SavedOffer.objects.filter(user=request.user, offer_id=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MySavedOffersView(generics.ListAPIView):
    serializer_class = SavedOfferSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SavedOffer.objects.filter(user=self.request.user).select_related('offer')


class JobAlertListCreateView(generics.ListCreateAPIView):
    serializer_class = JobAlertSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JobAlert.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class JobAlertDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JobAlert.objects.filter(user=self.request.user)
