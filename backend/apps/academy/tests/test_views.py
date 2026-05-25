import pytest
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from apps.academy.models import Category, Course

User = get_user_model()


@pytest.mark.django_db
class TestAcademyViews:
    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='student@test.com', username='student', password='test')
        self.client.force_authenticate(user=self.user)
        self.category = Category.objects.create(
            name='Philosophie',
            slug='philosophie',
            icon='BookOpen',
            color='text-accent-red',
            order=1
        )
        self.course = Course.objects.create(
            category=self.category,
            title='Introduction à la philosophie',
            slug='intro-philosophie',
            description_short='Un cours complet',
            content_type='article',
            difficulty='beginner',
            author=self.user,
            is_published=True,
        )

    def test_list_categories(self):
        response = self.client.get('/api/v1/academy/categories/')
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) >= 1

    def test_list_courses(self):
        response = self.client.get('/api/v1/academy/courses/')
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) >= 1

    def test_course_detail(self):
        response = self.client.get(f'/api/v1/academy/courses/{self.course.slug}/')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['title'] == 'Introduction à la philosophie'

    def test_enroll_course(self):
        response = self.client.post(f'/api/v1/academy/courses/{self.course.slug}/enroll/')
        assert response.status_code in (status.HTTP_201_CREATED, status.HTTP_200_OK)

    def test_my_enrollments(self):
        self.client.post(f'/api/v1/academy/courses/{self.course.slug}/enroll/')
        response = self.client.get('/api/v1/academy/my-enrollments/')
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) >= 1

    def test_my_enrollments_unauthenticated(self):
        self.client.force_authenticate(user=None)
        response = self.client.get('/api/v1/academy/my-enrollments/')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
