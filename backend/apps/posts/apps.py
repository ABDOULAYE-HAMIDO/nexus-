from django.apps import AppConfig


class PostsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.posts'
    label = 'posts'

    def ready(self):
        import apps.posts.signals  # noqa
        from django.db.models.signals import post_save, post_delete
        from django.db.models import F
        from .models import Post, PostSave
        from apps.comments.models import Comment

        def increment_comment_count(sender, instance, **kwargs):
            Post.objects.filter(pk=instance.post_id).update(
                comments_count=F('comments_count') + 1
            )

        def decrement_comment_count(sender, instance, **kwargs):
            Post.objects.filter(pk=instance.post_id).update(
                comments_count=F('comments_count') - 1
            )

        def increment_saves_count(sender, instance, **kwargs):
            Post.objects.filter(pk=instance.post_id).update(
                saves_count=F('saves_count') + 1
            )

        def decrement_saves_count(sender, instance, **kwargs):
            Post.objects.filter(pk=instance.post_id).update(
                saves_count=F('saves_count') - 1
            )

        post_save.connect(increment_comment_count, sender=Comment)
        post_delete.connect(decrement_comment_count, sender=Comment)
        post_save.connect(increment_saves_count, sender=PostSave)
        post_delete.connect(decrement_saves_count, sender=PostSave)
