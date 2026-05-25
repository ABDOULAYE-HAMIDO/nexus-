from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django_elasticsearch_dsl.registries import registry
from apps.accounts.models import UserProfile
from apps.posts.models import Post
from apps.communities.models import Community
from apps.opportunities.models import JobOffer

@receiver(post_save, sender=UserProfile)
@receiver(post_save, sender=Post)
@receiver(post_save, sender=Community)
@receiver(post_save, sender=JobOffer)
def update_document(sender, instance, **kwargs):
    try:
        registry.update(instance)
    except Exception:
        pass

@receiver(post_delete, sender=UserProfile)
@receiver(post_delete, sender=Post)
@receiver(post_delete, sender=Community)
@receiver(post_delete, sender=JobOffer)
def delete_document(sender, instance, **kwargs):
    try:
        registry.delete(instance)
    except Exception:
        pass
