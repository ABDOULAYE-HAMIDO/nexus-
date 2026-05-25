from django.db import models
from apps.accounts.models import CustomUser

class Conversation(models.Model):
    CONVERSATION_TYPES = [
        ('direct', 'Direct (1:1)'),
        ('group', 'Groupe'),
    ]
    conversation_type = models.CharField(max_length=10, choices=CONVERSATION_TYPES, default='direct')
    name = models.CharField(max_length=100, blank=True, help_text="Nom du groupe (vide pour les conversations directes).")
    avatar = models.ImageField(upload_to='conversations/', null=True, blank=True)
    created_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='created_conversations')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_message_text = models.CharField(max_length=200, blank=True)
    last_message_at = models.DateTimeField(null=True, blank=True)
    last_message_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='last_messages_sent')
    class Meta:
        ordering = ['-last_message_at', '-created_at']
    def __str__(self):
        return f"Conversation #{self.pk} ({self.conversation_type})"

class ConversationParticipant(models.Model):
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='participants')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='conversations')
    is_admin = models.BooleanField(default=False)
    joined_at = models.DateTimeField(auto_now_add=True)
    last_read_at = models.DateTimeField(null=True, blank=True)
    unread_count = models.PositiveIntegerField(default=0)
    is_muted = models.BooleanField(default=False)
    class Meta:
        unique_together = ['conversation', 'user']

class Message(models.Model):
    MESSAGE_TYPES = [('text', 'Texte'), ('image', 'Image'), ('video', 'Vidéo'), ('audio', 'Audio (vocal)'), ('file', 'Fichier'), ('gif', 'GIF'), ('location', 'Localisation'), ('system', 'Message système')]
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='sent_messages')
    message_type = models.CharField(max_length=20, choices=MESSAGE_TYPES, default='text')
    content = models.TextField(blank=True)
    metadata = models.JSONField(default=dict, help_text="Métadonnées selon le type : {url, filename, size, duration, lat, lng...}")
    reply_to = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='replies', help_text="Message auquel on répond (quote).")
    is_ephemeral = models.BooleanField(default=False, help_text="Si True, le message disparaît après ephemeral_hours heures (premium).")
    ephemeral_hours = models.PositiveSmallIntegerField(default=24)
    is_read = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False)
    edited_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        ordering = ['created_at']
        indexes = [models.Index(fields=['conversation', 'created_at'])]
    def __str__(self):
        return f"Message #{self.pk} de @{self.sender.username if self.sender else 'deleted'}"

class MessageReaction(models.Model):
    REACTION_CHOICES = [
        ('👍', 'Like'), ('❤️', 'Love'), ('😂', 'Haha'),
        ('😮', 'Wow'), ('😢', 'Sad'), ('🙏', 'Merci'),
    ]
    message = models.ForeignKey(Message, on_delete=models.CASCADE, related_name='reactions')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='message_reactions')
    reaction = models.CharField(max_length=10, choices=REACTION_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        unique_together = ['message', 'user', 'reaction']
    def __str__(self):
        return f"{self.reaction} par @{self.user.username} sur msg#{self.message.pk}"
