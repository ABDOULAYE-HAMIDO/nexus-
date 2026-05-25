from django.db.models.signals import post_save, post_delete, m2m_changed
from django.dispatch import receiver
from django.db.models import F, Count
from .models import Post, Reaction, Tag
from .tasks import invalidate_follower_feeds
from apps.accounts.models import UserProfile

@receiver(post_save, sender=Post)
def increment_post_count(sender, instance, created, **kwargs):
    if created and instance.status == 'published':
        UserProfile.objects.filter(user=instance.author).update(
            posts_count=F('posts_count') + 1
        )
        # Invalider le cache feed des abonnés
        invalidate_follower_feeds.delay(instance.author.pk)

@receiver(post_delete, sender=Post)
def decrement_post_count(sender, instance, **kwargs):
    UserProfile.objects.filter(user=instance.author).update(
        posts_count=F('posts_count') - 1
    )

@receiver(post_save, sender=Reaction)
def update_reaction_count(sender, instance, created, **kwargs):
    if created:
        Post.objects.filter(pk=instance.post_id).update(
            reactions_count=F('reactions_count') + 1
        )

@receiver(post_delete, sender=Reaction)
def decrement_reaction_count(sender, instance, **kwargs):
    Post.objects.filter(pk=instance.post_id).update(
        reactions_count=F('reactions_count') - 1
    )

@receiver(post_save, sender=Post)
def set_published_at(sender, instance, created, **kwargs):
    if created and instance.status == 'published' and not instance.published_at:
        Post.objects.filter(pk=instance.pk).update(
            published_at=instance.created_at
        )

@receiver(post_save, sender=Post)
def sync_tags(sender, instance, **kwargs):
    old_tags = set()
    if instance.pk:
        try:
            old_tags = set(Post.objects.filter(pk=instance.pk).values_list('tags', flat=True)[0] or [])
        except (IndexError, Post.DoesNotExist):
            pass
    new_tags = set(instance.tags or [])
    added = new_tags - old_tags
    removed = old_tags - new_tags
    lang = instance.language
    for tag_name in added:
        Tag.objects.update_or_create(name__iexact=tag_name, defaults={'name': tag_name, 'language': lang})
        Tag.objects.filter(name__iexact=tag_name).update(post_count=F('post_count') + 1)
    for tag_name in removed:
        Tag.objects.filter(name__iexact=tag_name).update(post_count=F('post_count') - 1)
        Tag.objects.filter(name__iexact=tag_name, post_count__lte=0).delete()

@receiver(post_delete, sender=Post)
def decrement_tag_counts(sender, instance, **kwargs):
    for tag_name in (instance.tags or []):
        Tag.objects.filter(name__iexact=tag_name).update(post_count=F('post_count') - 1)
        Tag.objects.filter(name__iexact=tag_name, post_count__lte=0).delete()
