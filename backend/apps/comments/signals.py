from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.db.models import F
from .models import Comment
from apps.posts.models import Post

@receiver(post_save, sender=Comment)
def increment_comment_count(sender, instance, created, **kwargs):
    if created:
        Post.objects.filter(pk=instance.post_id).update(
            comments_count=F('comments_count') + 1
        )

@receiver(post_delete, sender=Comment)
def decrement_comment_count(sender, instance, **kwargs):
    Post.objects.filter(pk=instance.post_id).update(
        comments_count=F('comments_count') - 1
    )
