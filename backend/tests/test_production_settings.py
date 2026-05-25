import pytest

from django.core.exceptions import ImproperlyConfigured

from config.settings.production_validation import validate_production_configuration


def test_validate_production_configuration_requires_frontend_url():
    with pytest.raises(ImproperlyConfigured):
        validate_production_configuration(
            {
                'FRONTEND_URL': '',
                'DJANGO_ALLOWED_HOSTS': ['api.nexus.example.com'],
                'DATABASE_URL': 'postgresql://nexus_user:nexus_pass@db.nexus.example.com:5432/nexus_db',
                'REDIS_URL': 'redis://redis.nexus.example.com:6379/0',
                'CELERY_BROKER_URL': 'redis://redis.nexus.example.com:6379/1',
                'CELERY_RESULT_BACKEND': 'redis://redis.nexus.example.com:6379/2',
            }
        )


def test_validate_production_configuration_requires_allowed_hosts():
    with pytest.raises(ImproperlyConfigured):
        validate_production_configuration(
            {
                'FRONTEND_URL': 'https://app.nexus.example.com',
                'DJANGO_ALLOWED_HOSTS': [],
                'DATABASE_URL': 'postgresql://nexus_user:nexus_pass@db.nexus.example.com:5432/nexus_db',
                'REDIS_URL': 'redis://redis.nexus.example.com:6379/0',
                'CELERY_BROKER_URL': 'redis://redis.nexus.example.com:6379/1',
                'CELERY_RESULT_BACKEND': 'redis://redis.nexus.example.com:6379/2',
            }
        )


def test_validate_production_configuration_defaults_origins_to_frontend_url():
    config = validate_production_configuration(
        {
            'FRONTEND_URL': 'https://app.nexus.example.com',
            'DJANGO_ALLOWED_HOSTS': ['api.nexus.example.com'],
            'DATABASE_URL': 'postgresql://nexus_user:nexus_pass@db.nexus.example.com:5432/nexus_db',
            'REDIS_URL': 'redis://redis.nexus.example.com:6379/0',
            'CELERY_BROKER_URL': 'redis://redis.nexus.example.com:6379/1',
            'CELERY_RESULT_BACKEND': 'redis://redis.nexus.example.com:6379/2',
        }
    )

    assert config['CORS_ALLOWED_ORIGINS'] == ['https://app.nexus.example.com']
    assert config['CSRF_TRUSTED_ORIGINS'] == ['https://app.nexus.example.com']


def test_validate_production_configuration_rejects_invalid_origin():
    with pytest.raises(ImproperlyConfigured):
        validate_production_configuration(
            {
                'FRONTEND_URL': 'not-an-url',
                'DJANGO_ALLOWED_HOSTS': ['api.nexus.example.com'],
                'DATABASE_URL': 'postgresql://nexus_user:nexus_pass@db.nexus.example.com:5432/nexus_db',
                'REDIS_URL': 'redis://redis.nexus.example.com:6379/0',
                'CELERY_BROKER_URL': 'redis://redis.nexus.example.com:6379/1',
                'CELERY_RESULT_BACKEND': 'redis://redis.nexus.example.com:6379/2',
            }
        )
