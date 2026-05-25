"""
Modèle de l'app follows.
Relation directionnelle user → user (follower suit following).
"""
from django.db import models
from apps.accounts.models import CustomUser


class Follow(models.Model):
    """
    Relation d'abonnement entre deux utilisateurs.
    follower suit following.
    """
    follower = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='following',   # user.following.all() → les gens que je suis
        help_text="L'utilisateur qui suit."
    )
    following = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='followers',   # user.followers.all() → mes abonnés
        help_text="L'utilisateur suivi."
    )
    created_at = models.DateTimeField(auto_now_add=True)
    is_accepted = models.BooleanField(
        default=True,
        help_text="False si le compte est privé et attend d'accepter la demande."
    )

    class Meta:
        unique_together = ['follower', 'following']
        indexes = [
            models.Index(fields=['follower', 'created_at']),
            models.Index(fields=['following', 'created_at']),
        ]
        verbose_name = 'Abonnement'
        verbose_name_plural = 'Abonnements'

    def __str__(self):
        return f"@{self.follower.username} → @{self.following.username}"
