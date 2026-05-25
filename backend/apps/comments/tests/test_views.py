import pytest
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from apps.posts.models import Post

User = get_user_model()


@pytest.mark.django_db
class TestCommentViews:
    def setup_method(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='commenter@test.com', username='commenter', password='test')
        self.other = User.objects.create_user(email='other@test.com', username='other', password='test')
        self.client.force_authenticate(user=self.user)
        self.post = Post.objects.create(author=self.other, post_type='short', content='Commentable post')

    def test_create_comment(self):
        response = self.client.post(f'/api/v1/comments/post/{self.post.pk}/', {
            'content': 'Excellent post!'
        }, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['content'] == 'Excellent post!'

    def test_list_comments(self):
        self.client.post(f'/api/v1/comments/post/{self.post.pk}/', {'content': 'Comment 1'}, format='json')
        self.client.post(f'/api/v1/comments/post/{self.post.pk}/', {'content': 'Comment 2'}, format='json')
        response = self.client.get(f'/api/v1/comments/post/{self.post.pk}/')
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) >= 2

    def test_delete_own_comment(self):
        res = self.client.post(f'/api/v1/comments/post/{self.post.pk}/', {'content': 'Delete me'}, format='json')
        comment_id = res.data['id']
        response = self.client.delete(f'/api/v1/comments/{comment_id}/')
        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_cannot_delete_others_comment(self):
        res = self.client.post(f'/api/v1/comments/post/{self.post.pk}/', {'content': 'Not deletable'}, format='json')
        self.client.force_authenticate(user=self.other)
        comment_id = res.data['id']
        response = self.client.delete(f'/api/v1/comments/{comment_id}/')
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_like_comment(self):
        res = self.client.post(f'/api/v1/comments/post/{self.post.pk}/', {'content': 'Liked'}, format='json')
        response = self.client.post(f'/api/v1/comments/{res.data["id"]}/like/')
        assert response.status_code in (status.HTTP_201_CREATED, status.HTTP_200_OK)
