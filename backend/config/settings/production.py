from urllib.parse import urlparse

from .base import *
import sentry_sdk
from sentry_sdk.integrations.django import DjangoIntegration
from sentry_sdk.integrations.celery import CeleryIntegration
from sentry_sdk.integrations.redis import RedisIntegration

from django.core.exceptions import ImproperlyConfigured

from .production_validation import validate_production_configuration

DEBUG = False


def _ensure_not_localhost(url_value, setting_name):
    parsed = urlparse(str(url_value))
    if parsed.hostname in {'localhost', '127.0.0.1'}:
        raise ImproperlyConfigured(
            f'Production setting {setting_name} must not point to localhost in production.'
        )


production_config = validate_production_configuration(
    {
        'FRONTEND_URL': env('FRONTEND_URL', default=''),
        'DJANGO_ALLOWED_HOSTS': env.list('DJANGO_ALLOWED_HOSTS', default=[]),
        'CORS_ALLOWED_ORIGINS': env.list('CORS_ALLOWED_ORIGINS', default=[]),
        'CSRF_TRUSTED_ORIGINS': env.list('CSRF_TRUSTED_ORIGINS', default=[]),
    }
)

FRONTEND_URL = production_config['FRONTEND_URL']
ALLOWED_HOSTS = production_config['ALLOWED_HOSTS']
CORS_ALLOWED_ORIGINS = production_config['CORS_ALLOWED_ORIGINS']
CSRF_TRUSTED_ORIGINS = production_config['CSRF_TRUSTED_ORIGINS']

_ensure_not_localhost(DATABASES['default'].get('HOST', ''), 'DATABASE_URL')
_ensure_not_localhost(CACHES['default']['LOCATION'], 'REDIS_URL')
_ensure_not_localhost(CELERY_BROKER_URL, 'CELERY_BROKER_URL')
_ensure_not_localhost(CELERY_RESULT_BACKEND, 'CELERY_RESULT_BACKEND')

# Sentry monitoring
if sentry_dsn := env('SENTRY_DSN', default=''):
    sentry_sdk.init(
        dsn=sentry_dsn,
        environment=env('SENTRY_ENVIRONMENT', default='production'),
        release=env('SENTRY_RELEASE', default=''),
        integrations=[DjangoIntegration(), CeleryIntegration(), RedisIntegration()],
        traces_sample_rate=env.float('SENTRY_TRACES_SAMPLE_RATE', default=0.1),
        send_default_pii=False,
    )

# Sécurité HTTPS
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
CSRF_COOKIE_HTTPONLY = True
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_SAMESITE = 'Lax'
SESSION_COOKIE_SAMESITE = 'Lax'
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_REFERRER_POLICY = 'same-origin'

# Logs production
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'json': {
            '()': 'pythonjsonlogger.json.JsonFormatter',
            'format': '%(asctime)s %(name)s %(levelname)s %(message)s',
        }
    },
    'handlers': {
        'console': {'class': 'logging.StreamHandler', 'formatter': 'json'},
    },
    'root': {
        'handlers': ['console'],
        'level': env('DJANGO_LOG_LEVEL', default='INFO'),
    },
    'loggers': {
        'django.server': {
            'handlers': ['console'],
            'level': 'INFO',
            'propagate': False,
        },
        'django.security.DisallowedHost': {
            'handlers': ['console'],
            'level': 'WARNING',
            'propagate': False,
        },
    },
}
