"""
Utilitaires partagés pour le projet NEXUS.
"""
import re
import uuid
from typing import Optional
from django.utils.text import slugify


def generate_unique_username(base: str, max_length: int = 30) -> str:
    """
    Génère un username unique à partir d'un nom de base.
    Remplace les caractères spéciaux, ajoute un suffixe UUID si nécessaire.
    """
    username = slugify(base, allow_unicode=False)
    username = re.sub(r'[^a-zA-Z0-9_-]', '', username)
    username = username[:max_length].strip('-_').lower()
    if not username:
        username = f'user{uuid.uuid4().hex[:8]}'
    return username


def normalize_url(url: str) -> str:
    """Ajoute https:// si aucun protocole n'est spécifié."""
    if not url:
        return ''
    url = url.strip()
    if not url.startswith(('http://', 'https://')):
        url = f'https://{url}'
    return url


def truncate_html(text: str, max_length: int = 300) -> str:
    """
    Tronque un texte à max_length caractères en coupant proprement
    sans briser les mots.
    """
    if len(text) <= max_length:
        return text
    return text[:max_length].rsplit(' ', 1)[0] + '...'


def parse_tags(tag_string: str) -> list:
    """
    Parse une chaîne de tags séparés par des virgules en liste nettoyée.
    Ex: "  IA, Philosophie,  Droit  " -> ["IA", "Philosophie", "Droit"]
    """
    return [t.strip().lower() for t in tag_string.split(',') if t.strip()]


def get_client_ip(request) -> str:
    """Extrait l'IP réelle du client depuis les headers proxy."""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR', '')
