from django.db import models
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from apps.accounts.models import CustomUser


class NotificationSettings(models.Model):
    CHANNELS = [
        ('in_app', 'In-app'),
        ('email', 'Email'),
        ('push', 'Push'),
    ]
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='notif_settings')
    reaction = models.CharField(max_length=10, choices=[(c, c) for c in ['all', 'in_app', 'email', 'push', 'none']], default='all')
    comment = models.CharField(max_length=10, default='all')
    reply = models.CharField(max_length=10, default='all')
    mention = models.CharField(max_length=10, default='all')
    follow = models.CharField(max_length=10, default='all')
    message = models.CharField(max_length=10, default='all')
    community_post = models.CharField(max_length=10, default='all')
    community_invite = models.CharField(max_length=10, default='all')
    live_started = models.CharField(max_length=10, default='all')
    event_reminder = models.CharField(max_length=10, default='all')
    system = models.CharField(max_length=10, default='all')
    premium_expires = models.CharField(max_length=10, default='all')
    # Do Not Disturb
    dnd_enabled = models.BooleanField(default=False)
    dnd_start = models.TimeField(null=True, blank=True, help_text="Début plage 'Ne pas déranger'")
    dnd_end = models.TimeField(null=True, blank=True, help_text="Fin plage 'Ne pas déranger'")
    # Email digest
    email_digest = models.CharField(max_length=10, choices=[('daily', 'Quotidien'), ('weekly', 'Hebdomadaire'), ('never', 'Jamais')], default='daily')
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Notif settings pour @{self.user.username}"

    class Meta:
        verbose_name_plural = 'Paramètres de notification'

class Notification(models.Model):
    NOTIFICATION_TYPES = [
        ('reaction', 'Réaction sur votre post'),
        ('comment', 'Commentaire sur votre post'),
        ('reply', 'Réponse à votre commentaire'),
        ('mention', 'Mention dans un post ou commentaire'),
        ('follow', 'Nouvel abonné'),
        ('message', 'Nouveau message privé'),
        ('community_post', 'Nouveau post dans une communauté'),
        ('community_invite', "Invitation à rejoindre une communauté"),
        ('live_started', 'Live démarré par quelqu\'un que vous suivez'),
        ('event_reminder', 'Rappel d\'événement'),
        ('system', 'Notification système'),
        ('premium_expires', 'Abonnement Premium proche de l\'expiration'),
    ]
    recipient = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='notifications')
    actor = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='triggered_notifications')
    notification_type = models.CharField(max_length=30, choices=NOTIFICATION_TYPES)
    text = models.CharField(max_length=300, help_text="Texte de la notification (pré-formaté).")
    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE, null=True, blank=True)
    object_id = models.PositiveIntegerField(null=True, blank=True)
    target = GenericForeignKey('content_type', 'object_id')
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['recipient', 'is_read', '-created_at'])]
    def __str__(self):
        return f"Notification pour @{self.recipient.username}: {self.notification_type}"
