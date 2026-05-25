from urllib.parse import urlparse

from django.core.exceptions import ImproperlyConfigured


def _require_non_empty(value, name):
    if value is None:
        raise ImproperlyConfigured(f'Production setting {name} is required.')

    normalized = str(value).strip()
    if not normalized:
        raise ImproperlyConfigured(f'Production setting {name} is required.')

    return normalized


def _require_host_list(value, name):
    hosts = value if isinstance(value, list) else []
    if not hosts:
        raise ImproperlyConfigured(f'Production setting {name} must contain at least one host.')

    normalized_hosts = []
    for host in hosts:
        normalized_host = str(host).strip()
        if not normalized_host:
            raise ImproperlyConfigured(f'Production setting {name} must not contain empty values.')
        normalized_hosts.append(normalized_host)

    return normalized_hosts


def _normalize_origin(value, name):
    normalized = _require_non_empty(value, name)
    parsed = urlparse(normalized)

    if parsed.scheme not in {'http', 'https'} or not parsed.netloc:
        raise ImproperlyConfigured(
            f'Production setting {name} must be an absolute URL with scheme and host.'
        )

    return normalized.rstrip('/')


def _resolve_origins(configured_origins, fallback_origin, name):
    if configured_origins:
        origins = configured_origins if isinstance(configured_origins, list) else [configured_origins]
    else:
        origins = [fallback_origin]

    return [_normalize_origin(origin, name) for origin in origins]


def validate_production_configuration(config):
    frontend_url = _normalize_origin(_require_non_empty(config.get('FRONTEND_URL', ''), 'FRONTEND_URL'), 'FRONTEND_URL')

    allowed_hosts = _require_host_list(config.get('DJANGO_ALLOWED_HOSTS', []), 'DJANGO_ALLOWED_HOSTS')
    cors_origins = _resolve_origins(
        config.get('CORS_ALLOWED_ORIGINS', []),
        frontend_url,
        'CORS_ALLOWED_ORIGINS',
    )
    csrf_origins = _resolve_origins(
        config.get('CSRF_TRUSTED_ORIGINS', []),
        frontend_url,
        'CSRF_TRUSTED_ORIGINS',
    )

    return {
        'FRONTEND_URL': frontend_url,
        'ALLOWED_HOSTS': allowed_hosts,
        'CORS_ALLOWED_ORIGINS': cors_origins,
        'CSRF_TRUSTED_ORIGINS': csrf_origins,
    }
