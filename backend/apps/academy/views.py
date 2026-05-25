from django.db import models
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Category, Course, Enrollment
from .serializers import CategorySerializer, CourseListSerializer, CourseDetailSerializer, EnrollmentSerializer


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class CourseListView(generics.ListAPIView):
    serializer_class = CourseListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Course.objects.filter(is_published=True).select_related('author__profile', 'category')
        category_slug = self.request.query_params.get('category')
        content_type = self.request.query_params.get('type')
        difficulty = self.request.query_params.get('difficulty')
        if category_slug:
            qs = qs.filter(category__slug=category_slug)
        if content_type:
            qs = qs.filter(content_type=content_type)
        if difficulty:
            qs = qs.filter(difficulty=difficulty)
        return qs


class CourseDetailView(generics.RetrieveAPIView):
    serializer_class = CourseDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'
    queryset = Course.objects.filter(is_published=True).select_related('author__profile', 'category')


class EnrollmentView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, slug):
        course = Course.objects.get(slug=slug, is_published=True)
        enrollment, created = Enrollment.objects.get_or_create(user=request.user, course=course)
        if created:
            Course.objects.filter(pk=course.pk).update(enrollment_count=models.F('enrollment_count') + 1)
        serializer = EnrollmentSerializer(enrollment)
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class MyEnrollmentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(user=self.request.user).select_related('course').order_by('-enrolled_at')
