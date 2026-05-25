import pytest
from django.contrib.auth import get_user_model
from apps.follows.models import Follow
from apps.accounts.models import UserProfile

User = get_user_model()


@pytest.mark.django_db
class TestFollow:
    def setup_method(self):
        self.follower = User.objects.create_user(email='follower@test.com', username='follower', password='test')
        self.following = User.objects.create_user(email='following@test.com', username='following', password='test')

    def test_follow_creates_relation(self):
        follow = Follow.objects.create(follower=self.follower, following=self.following)
        assert follow.pk is not None
        assert follow.is_accepted is True

    def test_unique_together(self):
        Follow.objects.create(follower=self.follower, following=self.following)
        with pytest.raises(Exception):
            Follow.objects.create(follower=self.follower, following=self.following)

    def test_follow_increments_counters(self):
        Follow.objects.create(follower=self.follower, following=self.following)
        assert UserProfile.objects.get(user=self.following).followers_count == 1
        assert UserProfile.objects.get(user=self.follower).following_count == 1

    def test_unfollow_decrements_counters(self):
        follow = Follow.objects.create(follower=self.follower, following=self.following)
        follow.delete()
        assert UserProfile.objects.get(user=self.following).followers_count == 0
        assert UserProfile.objects.get(user=self.follower).following_count == 0

    def test_str(self):
        follow = Follow.objects.create(follower=self.follower, following=self.following)
        assert str(follow) == '@follower → @following'
