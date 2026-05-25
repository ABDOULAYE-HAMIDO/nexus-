import django_filters
from .models import JobOffer

class JobOfferFilter(django_filters.FilterSet):
    offer_type = django_filters.CharFilter(lookup_expr='exact')
    remote = django_filters.CharFilter(lookup_expr='exact')
    is_active = django_filters.BooleanFilter()
    created_after = django_filters.DateFilter(field_name='created_at', lookup_expr='gte')
    skills = django_filters.CharFilter(field_name='skills_required', lookup_expr='contains')

    class Meta:
        model = JobOffer
        fields = ['offer_type', 'remote', 'is_active', 'location']
