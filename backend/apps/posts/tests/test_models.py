import pytest
from django.contrib.auth import get_user_model
from apps.posts.models import Post, Reaction, PostSave

User = get_user_model()


@pytest.mark.django_db
class TestPost:
    def setup_method(self):
        self.user = User.objects.create_user(email='author@test.com', username='author', password='test')

    def test_create_post(self):
        post = Post.objects.create(
            author=self.user,
            post_type='short',
            content='Hello NEXUS!',
        )
        assert post.pk is not None
        assert post.author == self.user
        assert post.status == 'published'
        assert post.content == 'Hello NEXUS!'

    def test_post_default_audience_public(self):
        post = Post.objects.create(author=self.user, post_type='short', content='test')
        assert post.audience == 'public'

    def test_post_default_status_published(self):
        post = Post.objects.create(author=self.user, post_type='short', content='test')
        assert post.status == 'published'

    def test_post_article_type(self):
        post = Post.objects.create(
            author=self.user,
            post_type='article',
            content='Long article content...'
        )
        assert post.post_type == 'article'

    def test_post_with_tags(self):
        post = Post.objects.create(
            author=self.user,
            post_type='short',
            content='With tags',
            tags=['IA', 'Philosophie']
        )
        assert len(post.tags) == 2
        assert 'IA' in post.tags

    def test_post_str(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Hello')
        assert 'author' in str(post)

    def test_post_reaction(self):
        post = Post.objects.create(author=self.user, post_type='short', content='React me!')
        reaction = Reaction.objects.create(
            user=self.user,
            post=post,
            reaction_type='like'
        )
        assert reaction.reaction_type == 'like'
        assert post.reactions.count() == 1

    def test_reaction_unique_per_user(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Unique react')
        Reaction.objects.create(user=self.user, post=post, reaction_type='like')
        with pytest.raises(Exception):
            Reaction.objects.create(user=self.user, post=post, reaction_type='brilliant')

    def test_post_save(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Save me!')
        saved = PostSave.objects.create(user=self.user, post=post)
        assert post.saves.count() == 1

    def test_post_pin(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Pin me!')
        assert post.is_pinned is False
        post.is_pinned = True
        post.save()
        assert Post.objects.get(pk=post.pk).is_pinned is True

    def test_post_with_domains(self):
        post = Post.objects.create(
            author=self.user,
            post_type='short',
            content='Domain test',
            domains=['Science', 'Technology']
        )
        assert post.domains == ['Science', 'Technology']

    def test_post_with_link(self):
        post = Post.objects.create(
            author=self.user,
            post_type='link',
            content='Check this',
            link_url='https://example.com'
        )
        assert post.link_url == 'https://example.com'

    def test_post_counts_default_zero(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Counts')
        assert post.reactions_count == 0
        assert post.comments_count == 0
        assert post.reposts_count == 0
        assert post.saves_count == 0
        assert post.views_count == 0
