from django.db.models.signals import post_save
from django.dispatch import receiver


@receiver(post_save, sender='posts.Post')
def notify_community_post(sender, instance, created, **kwargs):
    if created and instance.community and instance.audience != 'private':
        from .tasks import send_notification
        from apps.communities.models import Membership
        member_ids = Membership.objects.filter(community=instance.community, status='active').exclude(user=instance.author).values_list('user_id', flat=True)
        for mid in member_ids:
            send_notification.delay(recipient_id=mid, actor_id=instance.author_id, notification_type='community_post', target_id=instance.pk, target_content_type='post', text=f"@{instance.author.username} a publié dans {instance.community.name}")


@receiver(post_save, sender='live.LiveStream')
def notify_live_started(sender, instance, created, **kwargs):
    from .tasks import send_notification
    if created:
        from apps.follows.models import Follow
        follower_ids = Follow.objects.filter(following=instance.streamer).values_list('follower_id', flat=True)
        for fid in follower_ids:
            send_notification.delay(recipient_id=fid, actor_id=instance.streamer_id, notification_type='live_started', target_id=instance.pk, target_content_type='live', text=f"@{instance.streamer.username} a démarré un live : {instance.title}")


@receiver(post_save, sender='follows.Follow')
def notify_follow(sender, instance, created, **kwargs):
    if created:
        from .tasks import send_notification
        send_notification.delay(recipient_id=instance.following_id, actor_id=instance.follower_id, notification_type='follow', text=f"@{instance.follower.username} vous suit désormais")


@receiver(post_save, sender='comments.Comment')
def notify_comment(sender, instance, created, **kwargs):
    if created:
        from .tasks import send_notification
        post = instance.post
        # Notify post author
        if post.author_id != instance.author_id:
            send_notification.delay(recipient_id=post.author_id, actor_id=instance.author_id, notification_type='comment', target_id=instance.pk, target_content_type='comment', text=f"@{instance.author.username} a commenté votre publication")
        # Notify parent comment author (reply)
        if instance.parent_id:
            parent_author_id = instance.parent.author_id
            if parent_author_id != instance.author_id and parent_author_id != post.author_id:
                send_notification.delay(recipient_id=parent_author_id, actor_id=instance.author_id, notification_type='reply', target_id=instance.pk, target_content_type='comment', text=f"@{instance.author.username} a répondu à votre commentaire")
        # Notify mentioned users
        import re
        mentioned = re.findall(r'@(\w+)', instance.content)
        if mentioned:
            from apps.accounts.models import CustomUser
            mentioned_users = CustomUser.objects.filter(username__in=mentioned).exclude(pk=instance.author_id)
            for mu in mentioned_users:
                send_notification.delay(recipient_id=mu.pk, actor_id=instance.author_id, notification_type='mention', target_id=instance.pk, target_content_type='comment', text=f"@{instance.author.username} vous a mentionné dans un commentaire")


@receiver(post_save, sender='posts.Reaction')
def notify_reaction(sender, instance, created, **kwargs):
    if created:
        from .tasks import send_notification
        from apps.posts.models import Post
        post = Post.objects.filter(pk=instance.post_id).first()
        if post and post.author_id != instance.user_id:
            send_notification.delay(recipient_id=post.author_id, actor_id=instance.user_id, notification_type='reaction', target_id=instance.post_id, target_content_type='post', text=f"@{instance.user.username} a réagi à votre publication")
