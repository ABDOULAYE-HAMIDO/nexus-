from django.db import models
from django.conf import settings


class Report(models.Model):
    REASON_CHOICES = [
        ('spam', 'Spam'),
        ('harassment', 'Harcèlement'),
        ('hate_speech', 'Discours haineux'),
        ('violence', 'Violence'),
        ('misinformation', 'Désinformation'),
        ('copyright', 'Violation de droits d\'auteur'),
        ('impersonation', 'Usurpation d\'identité'),
        ('inappropriate', 'Contenu inapproprié'),
        ('other', 'Autre'),
    ]
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('reviewed', 'Examiné'),
        ('dismissed', 'Rejeté'),
        ('action_taken', 'Action prise'),
    ]
    CONTENT_TYPE_CHOICES = [
        ('post', 'Publication'),
        ('comment', 'Commentaire'),
        ('user', 'Profil'),
        ('community', 'Communauté'),
    ]

    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='reports_made'
    )
    content_type = models.CharField(max_length=20, choices=CONTENT_TYPE_CHOICES)
    content_id = models.PositiveIntegerField()
    reason = models.CharField(max_length=30, choices=REASON_CHOICES)
    description = models.TextField(blank=True, help_text="Détails supplémentaires")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='reviews_done'
    )
    review_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'signalement'
        verbose_name_plural = 'signalements'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['content_type', 'content_id']),
        ]

    def __str__(self):
        return f"Signalement #{self.pk} — {self.get_reason_display()}"
