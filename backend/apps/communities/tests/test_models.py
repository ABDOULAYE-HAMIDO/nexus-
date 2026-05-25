import pytest
from django.contrib.auth import get_user_model
from apps.communities.models import Community, Membership

User = get_user_model()


@pytest.mark.django_db
class TestCommunity:
    def setup_method(self):
        self.owner = User.objects.create_user(email='owner@test.com', username='owner', password='test')

    def test_create_public_community(self):
        community = Community.objects.create(
            name='Philosophes Modernes',
            slug='philosophes-modernes',
            description_short='Groupe de discussion',
            community_type='public',
            created_by=self.owner,
        )
        assert community.pk is not None
        assert community.community_type == 'public'
        assert community.members_count == 0

    def test_create_restricted_community(self):
        community = Community.objects.create(
            name='Restreinte',
            slug='restreinte',
            description_short='Sur invitation',
            community_type='restricted',
            created_by=self.owner,
        )
        assert community.community_type == 'restricted'

    def test_membership_created(self):
        community = Community.objects.create(
            name='Test',
            slug='test',
            community_type='public',
            created_by=self.owner,
        )
        membership = Membership.objects.create(
            user=self.owner,
            community=community,
            role='admin'
        )
        assert membership.role == 'admin'
        assert community.memberships.count() == 1

    def test_member_count_signal(self):
        community = Community.objects.create(
            name='Count Test',
            slug='count-test',
            community_type='public',
            created_by=self.owner,
        )
        Membership.objects.create(user=self.owner, community=community, role='admin')
        community.refresh_from_db()
        assert community.members_count == 1

    def test_community_str(self):
        community = Community.objects.create(
            name='Stratest',
            slug='stratest',
            community_type='public',
            created_by=self.owner,
        )
        assert str(community) == 'Stratest'
