from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.CategoryListView.as_view(), name='academy_categories'),
    path('courses/', views.CourseListView.as_view(), name='academy_courses'),
    path('courses/<slug:slug>/', views.CourseDetailView.as_view(), name='academy_course_detail'),
    path('courses/<slug:slug>/enroll/', views.EnrollmentView.as_view(), name='academy_enroll'),
    path('my-enrollments/', views.MyEnrollmentsView.as_view(), name='my_enrollments'),
]
