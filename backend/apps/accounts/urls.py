from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenBlacklistView
from . import views

urlpatterns = [
    # JWT
    path('token/', views.CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/blacklist/', TokenBlacklistView.as_view(), name='token_blacklist'),

    # Inscription & Profil
    path('register/', views.RegisterView.as_view(), name='register'),
    path('me/', views.MeView.as_view(), name='auth_me'),
    path('users/autocomplete/', views.UserAutocompleteView.as_view(), name='user_autocomplete'),

    # Gestion du compte
    path('change-email/', views.ChangeEmailView.as_view(), name='change_email'),
    path('change-password/', views.ChangePasswordView.as_view(), name='change_password'),
    path('account/', views.DeleteAccountView.as_view(), name='delete_account'),
    path('export/', views.ExportDataView.as_view(), name='export_data'),

    # OAuth Social Login
    path('social/<str:provider>/', views.SocialLoginView.as_view(), name='social_login'),
    path('social/providers/', views.SocialProvidersView.as_view(), name='social_providers'),
    path('social/<str:provider>/link/', views.SocialProvidersView.as_view(), name='social_link'),
    path('social/<str:provider>/unlink/', views.SocialProvidersView.as_view(), name='social_unlink'),

    # 2FA / TOTP
    path('2fa/setup/', views.Setup2FAView.as_view(), name='2fa_setup'),
    path('2fa/verify/', views.Verify2FAView.as_view(), name='2fa_verify'),
    path('2fa/disable/', views.Disable2FAView.as_view(), name='2fa_disable'),
    path('2fa/status/', views.Status2FAView.as_view(), name='2fa_status'),

    # Sessions Appareil
    path('sessions/', views.DeviceSessionListView.as_view(), name='device_sessions'),
    path('sessions/register/', views.RegisterDeviceSessionView.as_view(), name='register_device_session'),
    path('sessions/<int:pk>/', views.RevokeDeviceSessionView.as_view(), name='revoke_device_session'),
]
