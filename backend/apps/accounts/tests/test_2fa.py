import pytest
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
import pyotp

User = get_user_model()


@pytest.mark.django_db
class Test2FA:
    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='2fa@test.com', username='2fauser', password='TestPass123!'
        )
        self.client.force_authenticate(user=self.user)

    def test_setup_2fa(self):
        response = self.client.post('/api/v1/auth/2fa/setup/')
        assert response.status_code == status.HTTP_200_OK
        assert 'secret' in response.data
        assert 'provisioning_uri' in response.data
        assert 'qr_code_svg' in response.data

    def test_setup_2fa_twice_returns_conflict(self):
        self.client.post('/api/v1/auth/2fa/setup/')
        response = self.client.post('/api/v1/auth/2fa/setup/')
        assert response.status_code == status.HTTP_409_CONFLICT

    def test_verify_2fa_valid_code(self):
        setup_res = self.client.post('/api/v1/auth/2fa/setup/')
        secret = setup_res.data['secret']
        totp = pyotp.TOTP(secret)
        code = totp.now()
        response = self.client.post('/api/v1/auth/2fa/verify/', {'code': code})
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == '2fa_enabled'

    def test_verify_2fa_invalid_code(self):
        self.client.post('/api/v1/auth/2fa/setup/')
        response = self.client.post('/api/v1/auth/2fa/verify/', {'code': '000000'})
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_2fa_status_disabled(self):
        response = self.client.get('/api/v1/auth/2fa/status/')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['enabled'] is False

    def test_2fa_status_enabled(self):
        setup_res = self.client.post('/api/v1/auth/2fa/setup/')
        totp = pyotp.TOTP(setup_res.data['secret'])
        self.client.post('/api/v1/auth/2fa/verify/', {'code': totp.now()})
        response = self.client.get('/api/v1/auth/2fa/status/')
        assert response.data['enabled'] is True

    def test_disable_2fa(self):
        setup_res = self.client.post('/api/v1/auth/2fa/setup/')
        totp = pyotp.TOTP(setup_res.data['secret'])
        self.client.post('/api/v1/auth/2fa/verify/', {'code': totp.now()})
        response = self.client.post('/api/v1/auth/2fa/disable/', {'code': totp.now()})
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == '2fa_disabled'

    def test_2fa_requires_auth(self):
        self.client.force_authenticate(user=None)
        response = self.client.get('/api/v1/auth/2fa/status/')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
