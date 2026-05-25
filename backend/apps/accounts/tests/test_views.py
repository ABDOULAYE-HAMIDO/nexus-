import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from rest_framework import status

User = get_user_model()
from apps.accounts.models import UserProfile


@pytest.mark.django_db
class TestAuthViews:
    def setup_method(self):
        self.client = APIClient()
        self.user_data = {
            'email': 'user@test.com',
            'username': 'testuser',
            'password': 'TestPass123!',
            'password_confirm': 'TestPass123!',
        }

    def test_register(self):
        response = self.client.post('/api/v1/auth/register/', self.user_data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert User.objects.count() == 1

    def test_register_duplicate_email(self):
        self.client.post('/api/v1/auth/register/', self.user_data, format='json')
        response = self.client.post('/api/v1/auth/register/', self.user_data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_login(self):
        self.client.post('/api/v1/auth/register/', self.user_data, format='json')
        response = self.client.post('/api/v1/auth/token/', {
            'email': 'user@test.com',
            'password': 'TestPass123!',
        }, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert 'access' in response.data
        assert 'refresh' in response.data
        assert 'user' in response.data

    def test_login_wrong_password(self):
        self.client.post('/api/v1/auth/register/', self.user_data, format='json')
        response = self.client.post('/api/v1/auth/token/', {
            'email': 'user@test.com',
            'password': 'wrongpass',
        }, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_me_authenticated(self):
        self.client.post('/api/v1/auth/register/', self.user_data, format='json')
        login_res = self.client.post('/api/v1/auth/token/', {
            'email': 'user@test.com', 'password': 'TestPass123!',
        }, format='json')
        token = login_res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get('/api/v1/auth/me/')
        assert response.status_code == status.HTTP_200_OK

    def test_me_unauthenticated(self):
        response = self.client.get('/api/v1/auth/me/')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_register_and_login_roundtrip(self):
        reg_res = self.client.post('/api/v1/auth/register/', self.user_data, format='json')
        assert reg_res.status_code == 201
        login_res = self.client.post('/api/v1/auth/token/', {
            'email': 'user@test.com', 'password': 'TestPass123!',
        }, format='json')
        assert login_res.status_code == 200
        token = login_res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        me_res = self.client.get('/api/v1/auth/me/')
        assert me_res.status_code == 200
        assert me_res.data['user']['username'] == 'testuser'

    def test_change_password(self):
        self.client.post('/api/v1/auth/register/', self.user_data, format='json')
        login_res = self.client.post('/api/v1/auth/token/', {
            'email': 'user@test.com', 'password': 'TestPass123!',
        }, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {login_res.data["access"]}')
        response = self.client.post('/api/v1/auth/change-password/', {
            'current_password': 'TestPass123!',
            'new_password': 'NewPass456!',
            'confirm_password': 'NewPass456!',
        }, format='json')
        assert response.status_code == status.HTTP_200_OK

    def test_profile_detail(self):
        user = User.objects.create_user(email='prof@test.com', username='profileuser', password='test')
        response = self.client.get(f'/api/v1/profiles/{user.username}/')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['user']['username'] == 'profileuser'

    def test_follow_user(self):
        user1 = User.objects.create_user(email='a@test.com', username='usera', password='test')
        user2 = User.objects.create_user(email='b@test.com', username='userb', password='test')
        self.client.force_authenticate(user=user1)
        response = self.client.post(f'/api/v1/profiles/{user2.username}/follow/')
        assert response.status_code == status.HTTP_201_CREATED
        assert UserProfile.objects.get(user=user2).followers_count == 1

    def test_follow_self_raises(self):
        user = User.objects.create_user(email='self@test.com', username='selfuser', password='test')
        self.client.force_authenticate(user=user)
        response = self.client.post(f'/api/v1/profiles/{user.username}/follow/')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_unfollow_user(self):
        user1 = User.objects.create_user(email='a@test.com', username='usera', password='test')
        user2 = User.objects.create_user(email='b@test.com', username='userb', password='test')
        from apps.follows.models import Follow
        Follow.objects.create(follower=user1, following=user2)
        self.client.force_authenticate(user=user1)
        response = self.client.post(f'/api/v1/profiles/{user2.username}/unfollow/')
        assert response.status_code == status.HTTP_200_OK
        assert UserProfile.objects.get(user=user2).followers_count == 0

    def test_user_autocomplete(self):
        User.objects.create_user(email='alpha@test.com', username='alpha', password='test')
        User.objects.create_user(email='beta@test.com', username='beta', password='test')
        user = User.objects.create_user(email='auth@test.com', username='authuser', password='test')
        self.client.force_authenticate(user=user)
        response = self.client.get('/api/v1/auth/users/autocomplete/', {'q': 'alp'})
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) >= 1

    def test_export_data(self):
        user = User.objects.create_user(email='export@test.com', username='exportuser', password='test')
        self.client.force_authenticate(user=user)
        response = self.client.get('/api/v1/auth/export/')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['user']['username'] == 'exportuser'
