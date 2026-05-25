import importlib
import sys
import types

import django
from django.test import override_settings


def test_metrics_route_is_registered_in_non_debug_mode(monkeypatch):
    django.setup()

    fake_prometheus_urls = types.ModuleType('django_prometheus.urls')
    fake_prometheus_urls.urlpatterns = []

    fake_prometheus = types.ModuleType('django_prometheus')
    fake_prometheus.urls = fake_prometheus_urls

    monkeypatch.setitem(sys.modules, 'django_prometheus', fake_prometheus)
    monkeypatch.setitem(sys.modules, 'django_prometheus.urls', fake_prometheus_urls)

    import config.urls as urls_module

    try:
        with override_settings(DEBUG=False):
            importlib.reload(urls_module)
            assert any(str(route.pattern) == 'metrics/' for route in urls_module.urlpatterns)
    finally:
        importlib.reload(urls_module)
