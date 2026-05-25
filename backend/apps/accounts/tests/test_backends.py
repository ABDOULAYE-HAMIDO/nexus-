import pytest
from apps.accounts.backends import get_oauth_provider, OAUTH_PROVIDERS


class TestOAuthProviders:
    def test_get_google_provider(self):
        provider = get_oauth_provider('google')
        assert provider.provider_name == 'google'

    def test_get_github_provider(self):
        provider = get_oauth_provider('github')
        assert provider.provider_name == 'github'

    def test_get_linkedin_provider(self):
        provider = get_oauth_provider('linkedin')
        assert provider.provider_name == 'linkedin'

    def test_invalid_provider_raises(self):
        with pytest.raises(ValueError, match='Provider OAuth non supporté'):
            get_oauth_provider('invalid')

    def test_case_insensitive(self):
        provider = get_oauth_provider('Google')
        assert provider.provider_name == 'google'

    def test_all_providers_registered(self):
        assert set(OAUTH_PROVIDERS.keys()) == {'google', 'github', 'linkedin'}

    def test_oauth_provider_invalid_token_returns_none(self):
        provider = get_oauth_provider('google')
        result = provider.get_user_info('invalid_token_xxxx')
        assert result is None
