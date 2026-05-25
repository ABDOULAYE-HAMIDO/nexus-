from django.urls import path
from . import views

urlpatterns = [
    path('', views.JobOfferListCreateView.as_view(), name='opportunities_list'),
    path('<int:pk>/', views.JobOfferDetailView.as_view(), name='opportunity_detail'),
    path('<int:pk>/apply/', views.ApplyToOfferView.as_view(), name='opportunity_apply'),
    path('<int:pk>/save/', views.SavedOfferView.as_view(), name='opportunity_save'),
    path('my-applications/', views.MyApplicationsView.as_view(), name='my_applications'),
    path('my-saved/', views.MySavedOffersView.as_view(), name='my_saved_offers'),
    path('alerts/', views.JobAlertListCreateView.as_view(), name='job_alerts'),
    path('alerts/<int:pk>/', views.JobAlertDeleteView.as_view(), name='job_alert_delete'),
]
