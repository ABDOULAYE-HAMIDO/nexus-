from django.urls import path

from .views import health_check, liveness_check, readiness_check

urlpatterns = [
    path('', health_check, name='health'),
    path('ready/', readiness_check, name='health_ready'),
    path('live/', liveness_check, name='health_live'),
]
