import json
from unittest.mock import patch

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def suppress_account_tasks():
    with patch('apps.accounts.tasks.create_stripe_customer.delay'), patch('apps.accounts.tasks.send_welcome_email.delay'):
        yield


@pytest.fixture
def sample_user(suppress_account_tasks):
    return User.objects.create_user(
        email='sample@example.com',
        username='sampleuser',
        password='StrongPass123!',
    )


@pytest.mark.django_db
def test_register_creates_user_and_profile(api_client, suppress_account_tasks):
    response = api_client.post(
        '/api/v1/auth/register/',
        {
            'email': 'newuser@example.com',
            'username': 'newuser',
            'password': 'StrongPass123!',
            'password_confirm': 'StrongPass123!',
        },
        format='json',
    )

    assert response.status_code == 201
    assert response.data['email'] == 'newuser@example.com'
    assert response.data['username'] == 'newuser'
    assert User.objects.filter(email='newuser@example.com').exists()
    assert User.objects.get(email='newuser@example.com').profile is not None


@pytest.mark.django_db
def test_obtain_token_returns_tokens_and_user(api_client, sample_user):
    response = api_client.post(
        '/api/v1/auth/token/',
        {'email': 'sample@example.com', 'password': 'StrongPass123!'},
        format='json',
    )

    assert response.status_code == 200
    assert 'access' in response.data
    assert 'refresh' in response.data
    assert response.data['user']['email'] == 'sample@example.com'
    assert response.data['user']['username'] == 'sampleuser'


@pytest.mark.django_db
def test_me_requires_authentication(api_client):
    response = api_client.get('/api/v1/auth/me/')

    assert response.status_code == 401


@pytest.mark.django_db
def test_me_returns_authenticated_user_payload(api_client, sample_user):
    api_client.force_authenticate(user=sample_user)

    response = api_client.get('/api/v1/auth/me/')

    assert response.status_code == 200
    assert response.data['user']['email'] == 'sample@example.com'


@pytest.mark.django_db
def test_health_endpoint_reports_ready(api_client):
    response = api_client.get('/health/')
    payload = json.loads(response.content.decode())

    assert response.status_code in (200, 503)
    assert payload['service'] == 'nexus-backend'
    assert payload['environment'] in ('development', 'production')
    assert payload['timestamp']
    assert 'components' in payload
    assert 'database' in payload['components']
    assert 'cache' in payload['components']


@pytest.mark.django_db
def test_ready_endpoint_returns_operational_metadata(api_client):
    response = api_client.get('/health/ready/')
    payload = json.loads(response.content.decode())

    assert response.status_code in (200, 503)
    assert payload['service'] == 'nexus-backend'
    assert payload['environment'] in ('development', 'production')
    assert payload['timestamp']
    assert 'components' in payload


@pytest.mark.django_db
def test_live_endpoint_returns_liveness_payload(api_client):
    response = api_client.get('/health/live/')
    payload = json.loads(response.content.decode())

    assert response.status_code == 200
    assert payload['status'] == 'ok'
    assert payload['service'] == 'nexus-backend'
    assert payload['environment'] in ('development', 'production')
    assert payload['timestamp']
