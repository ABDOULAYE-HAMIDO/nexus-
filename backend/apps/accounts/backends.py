"""
Backends d'authentification OAuth2 pour NEXUS.

Supporte Google, GitHub, LinkedIn.
Chaque backend valide un access_token avec l'API du fournisseur,
extrait les données utilisateur, crée ou récupère le compte local,
et retourne un CustomUser prêt à générer des JWT.

Utilisation (frontend) :
  1. Le frontend obtient un access_token via le SDK OAuth du fournisseur
  2. POST /api/v1/auth/social/{provider}/ avec {"access_token": "..."}
  3. Le backend valide, crée/connecte l'utilisateur, retourne JWT
"""
import logging
from typing import Optional

import requests
from django.db import transaction

from apps.accounts.models import CustomUser

logger = logging.getLogger(__name__)


class OAuthProvider:
    """Classe de base pour les providers OAuth."""

    provider_name: str = ''
    user_info_url: str = ''
    headers: dict = {}

    def get_user_info(self, access_token: str) -> Optional[dict]:
        """
        Valide l'access_token auprès du fournisseur et retourne
        les infos utilisateur standardisées :
        {
            'sub': '...',          # ID unique chez le provider
            'email': '...',
            'email_verified': True/False,
            'first_name': '...',
            'last_name': '...',
            'avatar_url': '...',
        }
        """
        raise NotImplementedError

    @transaction.atomic
    def get_or_create_user(self, user_info: dict) -> CustomUser:
        """
        Crée ou récupère un CustomUser à partir des infos OAuth.
        Si l'email existe déjà, on lie le compte OAuth.
        Sinon on crée un nouvel utilisateur.
        """
        email = user_info.get('email', '')
        if not email:
            raise ValueError(f"L'email est requis pour le provider {self.provider_name}")

        user, created = CustomUser.objects.get_or_create(
            email=email,
            defaults={
                'username': self._generate_username(user_info),
                'is_verified': user_info.get('email_verified', False),
                'is_active': True,
            }
        )

        if created:
            logger.info(f"Nouvel utilisateur créé via {self.provider_name}: {email}")
        else:
            logger.info(f"Utilisateur existant connecté via {self.provider_name}: {email}")

        # Mettre à jour le profil si des infos sont disponibles
        first_name = user_info.get('first_name', '')
        last_name = user_info.get('last_name', '')
        avatar_url = user_info.get('avatar_url', '')

        if first_name or last_name or avatar_url:
            profile = getattr(user, 'profile', None)
            if profile:
                if first_name and not profile.first_name:
                    profile.first_name = first_name
                if last_name and not profile.last_name:
                    profile.last_name = last_name
                profile.save(update_fields=['first_name', 'last_name'])

        return user

    def _generate_username(self, user_info: dict) -> str:
        """Génère un username unique à partir des infos OAuth."""
        from core.utils import generate_unique_username
        email = user_info.get('email', '')
        name = user_info.get('first_name', '') or user_info.get('last_name', '') or ''
        base = name or email.split('@')[0]
        return generate_unique_username(base)


class GoogleOAuthProvider(OAuthProvider):
    provider_name = 'google'
    user_info_url = 'https://www.googleapis.com/oauth2/v3/userinfo'

    def get_user_info(self, access_token: str) -> Optional[dict]:
        response = requests.get(
            self.user_info_url,
            headers={'Authorization': f'Bearer {access_token}'},
            timeout=10,
        )
        if not response.ok:
            logger.error(f"Google OAuth error: {response.status_code} {response.text}")
            return None

        data = response.json()
        return {
            'sub': data.get('sub'),
            'email': data.get('email', ''),
            'email_verified': data.get('email_verified', False),
            'first_name': data.get('given_name', ''),
            'last_name': data.get('family_name', ''),
            'avatar_url': data.get('picture', ''),
        }


class GitHubOAuthProvider(OAuthProvider):
    provider_name = 'github'
    user_info_url = 'https://api.github.com/user'

    def get_user_info(self, access_token: str) -> Optional[dict]:
        response = requests.get(
            self.user_info_url,
            headers={
                'Authorization': f'Bearer {access_token}',
                'Accept': 'application/json',
            },
            timeout=10,
        )
        if not response.ok:
            logger.error(f"GitHub OAuth error: {response.status_code} {response.text}")
            return None

        data = response.json()
        # GitHub ne fournit pas forcement l'email primaire via /user
        # On récupère l'email principal séparément si besoin
        email = data.get('email', '')
        if not email:
            email_data = requests.get(
                'https://api.github.com/user/emails',
                headers={
                    'Authorization': f'Bearer {access_token}',
                    'Accept': 'application/json',
                },
                timeout=10,
            ).json()
            for e in email_data:
                if e.get('primary') and e.get('verified'):
                    email = e.get('email', '')
                    break
            if not email and email_data:
                email = email_data[0].get('email', '')

        name_parts = (data.get('name') or '').split(' ', 1)
        return {
            'sub': str(data.get('id', '')),
            'email': email,
            'email_verified': True,
            'first_name': name_parts[0] if name_parts else '',
            'last_name': name_parts[1] if len(name_parts) > 1 else '',
            'avatar_url': data.get('avatar_url', ''),
        }


class LinkedInOAuthProvider(OAuthProvider):
    provider_name = 'linkedin'
    user_info_url = 'https://api.linkedin.com/v2/userinfo'

    def get_user_info(self, access_token: str) -> Optional[dict]:
        response = requests.get(
            self.user_info_url,
            headers={'Authorization': f'Bearer {access_token}'},
            timeout=10,
        )
        if not response.ok:
            logger.error(f"LinkedIn OAuth error: {response.status_code} {response.text}")
            return None

        data = response.json()
        return {
            'sub': data.get('sub', ''),
            'email': data.get('email', ''),
            'email_verified': data.get('email_verified', False),
            'first_name': data.get('given_name', ''),
            'last_name': data.get('family_name', ''),
            'avatar_url': data.get('picture', ''),
        }


# Registry des providers disponibles
OAUTH_PROVIDERS: dict[str, OAuthProvider] = {
    'google': GoogleOAuthProvider(),
    'github': GitHubOAuthProvider(),
    'linkedin': LinkedInOAuthProvider(),
}


def get_oauth_provider(provider_name: str) -> OAuthProvider:
    """Retourne le provider OAuth correspondant ou lève une exception."""
    provider = OAUTH_PROVIDERS.get(provider_name.lower())
    if not provider:
        raise ValueError(f"Provider OAuth non supporté: {provider_name}. Supportés: {list(OAUTH_PROVIDERS.keys())}")
    return provider
