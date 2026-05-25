import pytest
from rest_framework.test import APIRequestFactory
from apps.accounts.serializers import (
    RegisterSerializer, PublicUserSerializer, UserProfileSerializer, UpdateProfileSerializer
)
from apps.accounts.models import CustomUser, UserProfile


@pytest.mark.django_db
class TestRegisterSerializer:
    def test_valid_registration(self):
        data = {
            'email': 'new@test.com',
            'username': 'newuser',
            'password': 'StrongPass123!',
            'password_confirm': 'StrongPass123!',
        }
        serializer = RegisterSerializer(data=data)
        assert serializer.is_valid(), serializer.errors

    def test_password_mismatch(self):
        data = {
            'email': 'new@test.com',
            'username': 'newuser',
            'password': 'Pass123!',
            'password_confirm': 'DifferentPass123!',
        }
        serializer = RegisterSerializer(data=data)
        assert not serializer.is_valid()

    def test_invalid_username_special_chars(self):
        data = {
            'email': 'new@test.com',
            'username': 'user name!',
            'password': 'StrongPass123!',
            'password_confirm': 'StrongPass123!',
        }
        serializer = RegisterSerializer(data=data)
        assert not serializer.is_valid()
