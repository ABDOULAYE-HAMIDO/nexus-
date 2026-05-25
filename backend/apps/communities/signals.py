from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import Community, Membership


@receiver(post_save, sender=Membership)
def update_members_count_on_save(sender, instance, created, **kwargs):
    if instance.status == 'active':
        instance.community.members_count = instance.community.memberships.filter(status='active').count()
        instance.community.save(update_fields=['members_count'])


@receiver(post_delete, sender=Membership)
def update_members_count_on_delete(sender, instance, **kwargs):
    instance.community.members_count = instance.community.memberships.filter(status='active').count()
    instance.community.save(update_fields=['members_count'])
