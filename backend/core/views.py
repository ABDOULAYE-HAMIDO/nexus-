import os
import time

from django.conf import settings
from django.core.cache import cache
from django.db import connection
from django.http import JsonResponse
from django.utils import timezone


def _get_environment():
    return os.environ.get('SENTRY_ENVIRONMENT') or ('production' if not settings.DEBUG else 'development')


def _build_payload(status, components):
    payload = {
        'status': status,
        'service': 'nexus-backend',
        'environment': _get_environment(),
        'timestamp': timezone.now().isoformat(),
        'components': components,
    }

    release = os.environ.get('SENTRY_RELEASE')
    if release:
        payload['release'] = release

    return payload


def _check_database():
    start = time.perf_counter()
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
        latency_ms = round((time.perf_counter() - start) * 1000, 2)
        return {'status': 'ok', 'latency_ms': latency_ms}
    except Exception as exc:
        return {'status': 'unavailable', 'error': str(exc)}


def _check_cache():
    start = time.perf_counter()
    key = 'nexus-health-check'
    try:
        cache.set(key, 'ok', timeout=5)
        value = cache.get(key)
        latency_ms = round((time.perf_counter() - start) * 1000, 2)
        if value != 'ok':
            return {'status': 'unavailable', 'error': 'cache readback mismatch', 'latency_ms': latency_ms}
        return {'status': 'ok', 'latency_ms': latency_ms}
    except Exception as exc:
        return {'status': 'unavailable', 'error': str(exc)}
    finally:
        try:
            cache.delete(key)
        except Exception:
            pass


def health_check(request):
    db = _check_database()
    cache_status = _check_cache()
    overall = 'ok' if db['status'] == 'ok' and cache_status['status'] == 'ok' else 'degraded'
    payload = _build_payload(
        overall,
        {
            'database': db,
            'cache': cache_status,
        },
    )
    status_code = 200 if overall == 'ok' else 503
    return JsonResponse(payload, status=status_code)


def readiness_check(request):
    return health_check(request)


def liveness_check(request):
    return JsonResponse(_build_payload('ok', {}))
