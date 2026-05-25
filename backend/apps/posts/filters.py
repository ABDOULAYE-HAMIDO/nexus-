import django_filters
from .models import Post

class PostFilter(django_filters.FilterSet):
    post_type = django_filters.CharFilter(lookup_expr='exact')
    author = django_filters.NumberFilter(field_name='author__id')
    community = django_filters.NumberFilter(field_name='community__id')
    tags = django_filters.CharFilter(lookup_expr='icontains')
    domains = django_filters.CharFilter(lookup_expr='icontains')
    created_after = django_filters.DateTimeFilter(field_name='created_at', lookup_expr='gte')
    created_before = django_filters.DateTimeFilter(field_name='created_at', lookup_expr='lte')

    class Meta:
        model = Post
        fields = ['post_type', 'author', 'community', 'tags', 'domains', 'audience', 'status']
