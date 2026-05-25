from rest_framework import serializers
from .models import Category, Course, Enrollment


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'icon', 'description', 'color', 'order']


class CourseListSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Course
        fields = ['id', 'title', 'slug', 'description_short', 'content_type', 'thumbnail', 'duration_minutes', 'difficulty', 'author_name', 'category_name', 'enrollment_count', 'rating_avg', 'tags', 'is_published', 'created_at']

    def get_author_name(self, obj):
        return obj.author.profile.display_name if obj.author and hasattr(obj.author, 'profile') else (obj.author.username if obj.author else '')


class CourseDetailSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    category = CategorySerializer(read_only=True)

    class Meta:
        model = Course
        fields = '__all__'

    def get_author_name(self, obj):
        return obj.author.profile.display_name if obj.author and hasattr(obj.author, 'profile') else (obj.author.username if obj.author else '')


class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ['id', 'course', 'progress_pct', 'completed', 'certificate_url', 'enrolled_at', 'completed_at']
        read_only_fields = ['progress_pct', 'completed', 'certificate_url', 'enrolled_at', 'completed_at']
