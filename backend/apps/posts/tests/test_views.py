import pytest
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from apps.posts.models import Post

User = get_user_model()


@pytest.mark.django_db
class TestPostViews:
    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='poster@test.com', username='poster', password='test')
        self.client.force_authenticate(user=self.user)

    def test_create_post(self):
        response = self.client.post('/api/v1/posts/', {
            'post_type': 'short',
            'content': 'Mon premier post NEXUS!',
        }, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['content'] == 'Mon premier post NEXUS!'

    def test_list_posts(self):
        Post.objects.create(author=self.user, post_type='short', content='Post 1')
        Post.objects.create(author=self.user, post_type='article', content='Post 2')
        response = self.client.get('/api/v1/posts/')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] >= 2

    def test_retrieve_post(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Detail test')
        response = self.client.get(f'/api/v1/posts/{post.pk}/')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['content'] == 'Detail test'

    def test_update_own_post(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Original')
        response = self.client.patch(f'/api/v1/posts/{post.pk}/', {
            'content': 'Updated content'
        }, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['content'] == 'Updated content'

    def test_delete_own_post(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Delete me')
        response = self.client.delete(f'/api/v1/posts/{post.pk}/')
        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_cannot_update_others_post(self):
        other = User.objects.create_user(email='other@test.com', username='other', password='test')
        post = Post.objects.create(author=other, post_type='short', content='Not mine')
        response = self.client.patch(f'/api/v1/posts/{post.pk}/', {'content': 'Hacked'}, format='json')
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_react_to_post(self):
        post = Post.objects.create(author=self.user, post_type='short', content='React')
        response = self.client.post(f'/api/v1/posts/{post.pk}/react/', {
            'reaction_type': 'like'
        }, format='json')
        assert response.status_code in (status.HTTP_201_CREATED, status.HTTP_200_OK)

    def test_pin_post(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Pin')
        response = self.client.post(f'/api/v1/posts/{post.pk}/pin/')
        assert response.status_code == status.HTTP_200_OK

    def test_save_post(self):
        post = Post.objects.create(author=self.user, post_type='short', content='Save')
        response = self.client.post(f'/api/v1/posts/{post.pk}/save/')
        assert response.status_code in (status.HTTP_201_CREATED, status.HTTP_200_OK)

    def test_feed_following(self):
        Post.objects.create(author=self.user, post_type='short', content='Feed post')
        response = self.client.get('/api/v1/feed/following/')
        assert response.status_code == status.HTTP_200_OK
