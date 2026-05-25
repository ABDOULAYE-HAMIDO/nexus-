from django.urls import path
from . import views

urlpatterns = [
    path('reports/', views.ReportListView.as_view(), name='report_list'),
    path('reports/create/', views.CreateReportView.as_view(), name='create_report'),
    path('reports/<int:pk>/review/', views.ReviewReportView.as_view(), name='review_report'),
]
