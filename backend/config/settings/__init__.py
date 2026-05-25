"""
Sélectionne le bon fichier de settings selon DJANGO_ENV.
Par défaut : development.
Fixe une clé secrète de fallback pour le développement local
quand DJANGO_SECRET_KEY n'est pas défini dans l'environnement.
"""
import os

if not os.environ.get('DJANGO_SECRET_KEY'):
    os.environ.setdefault('DJANGO_SECRET_KEY', 'dev-fallback-key-not-for-production')

env = os.environ.get('DJANGO_ENV', 'development')

if env == 'production':
    from .production import *
elif env == 'testing':
    from .development import *
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': ':memory:',
        }
    }
else:
    from .development import *
