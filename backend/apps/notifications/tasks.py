from celery import shared_task
import logging

logger = logging.getLogger(__name__)

@shared_task(bind=True, max_retries=3)
def send_notification(self, recipient_id: int, actor_id: int | None, notification_type: str, target_id: int | None = None, target_content_type: str | None = None, text: str | None = None):
    try:
        from .models import Notification
        from apps.accounts.models import CustomUser
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync
        if actor_id and actor_id == recipient_id:
            return
        recipient = CustomUser.objects.get(pk=recipient_id)
        actor = CustomUser.objects.filter(pk=actor_id).first() if actor_id else None
        if not text:
            texts = {
                'reaction': f"@{actor.username} a réagi à votre post" if actor else "Quelqu'un a réagi à votre post",
                'comment': f"@{actor.username} a commenté votre post" if actor else "Commentaire reçu",
                'reply': f"@{actor.username} a répondu à votre commentaire" if actor else "Réponse reçue",
                'mention': f"@{actor.username} vous a mentionné" if actor else "Vous avez été mentionné",
                'follow': f"@{actor.username} vous suit désormais" if actor else "Nouvel abonné",
                'message': f"@{actor.username} vous a envoyé un message" if actor else "Nouveau message",
                'live_started': f"@{actor.username} a démarré un live" if actor else "Live démarré",
                'system': "Notification système",
            }
            text = texts.get(notification_type, "Nouvelle notification")
        content_type = None
        if target_content_type and target_id:
            from django.contrib.contenttypes.models import ContentType as CT
            from django.apps import apps
            model_map = {'post': 'posts.post', 'comment': 'comments.comment', 'community': 'communities.community'}
            if target_content_type in model_map:
                app_label, model_name = model_map[target_content_type].split('.')
                model = apps.get_model(app_label, model_name)
                content_type = CT.objects.get_for_model(model)
        notification = Notification.objects.create(recipient=recipient, actor=actor, notification_type=notification_type, text=text, content_type=content_type, object_id=target_id)
        from .serializers import NotificationSerializer
        channel_layer = get_channel_layer()
        notification_data = NotificationSerializer(notification).data
        try:
            async_to_sync(channel_layer.group_send)(f'notifications_{recipient_id}', {'type': 'new_notification', 'notification': notification_data})
        except Exception:
            pass
        if recipient.expo_push_token:
            send_expo_push.delay(push_token=recipient.expo_push_token, title=f"NEXUS — {notification.get_notification_type_display()}", body=text, data={'notification_id': notification.pk, 'type': notification_type})
        logger.info(f"Notification créée pour @{recipient.username}: {notification_type}")
    except Exception as exc:
        logger.error(f"Erreur send_notification: {exc}")
        raise self.retry(exc=exc)

@shared_task(bind=True, max_retries=3)
def send_email_digest(self, user_id: int, frequency: str = 'daily'):
    try:
        from django.utils import timezone
        from datetime import timedelta
        from apps.accounts.models import CustomUser
        from .models import Notification
        user = CustomUser.objects.get(pk=user_id)
        since = timezone.now() - timedelta(days=1 if frequency == 'daily' else 7)
        notifications = Notification.objects.filter(recipient=user, created_at__gte=since).order_by('-created_at')[:20]
        if not notifications:
            return
        lines = [f"Bonjour @{user.username}, voici votre résumé {'quotidien' if frequency == 'daily' else 'hebdomadaire'} :", ""]
        for n in notifications:
            lines.append(f"• [{n.get_notification_type_display()}] {n.text}")
        body = "\n".join(lines)
        from django.core.mail import send_mail
        from django.conf import settings
        send_mail(
            subject=f"NEXUS — Résumé {'quotidien' if frequency == 'daily' else 'hebdomadaire'}",
            message=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=True,
        )
        logger.info(f"Email digest envoyé à @{user.username}")
    except Exception as exc:
        logger.error(f"Erreur email digest pour user {user_id}: {exc}")
        raise self.retry(exc=exc)


@shared_task
def send_expo_push(push_token: str, title: str, body: str, data: dict = None):
    import httpx
    payload = {'to': push_token, 'title': title, 'body': body, 'data': data or {}, 'sound': 'default', 'badge': 1}
    try:
        response = httpx.post('https://exp.host/--/api/v2/push/send', json=payload, timeout=10.0)
        response.raise_for_status()
        logger.info(f"Push notification envoyée à {push_token}")
    except Exception as e:
        logger.error(f"Erreur push notification Expo: {e}")
