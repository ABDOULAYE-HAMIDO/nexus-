from .base import *

DEBUG = True

# CORS permissif en développement
CORS_ALLOW_ALL_ORIGINS = True

# Profiling SQL
INSTALLED_APPS += ['silk', 'debug_toolbar']
MIDDLEWARE = ['debug_toolbar.middleware.DebugToolbarMiddleware'] + MIDDLEWARE + ['silk.middleware.SilkyMiddleware']
INTERNAL_IPS = ['127.0.0.1']
SILKY_PYTHON_PROFILER = True

# Email en console
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Logs détaillés
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {'class': 'logging.StreamHandler'},
    },
    'root': {'handlers': ['console'], 'level': 'INFO'},
    'loggers': {
        'django.db.backends': {'handlers': ['console'], 'level': 'DEBUG', 'propagate': False},
    },
}
