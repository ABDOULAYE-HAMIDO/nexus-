from django.db import models
from apps.accounts.models import CustomUser

class Community(models.Model):
    COMMUNITY_TYPES = [
        ('public', 'Publique — rejoignable librement'),
        ('restricted', 'Restreinte — demande d\'adhésion'),
        ('private', 'Privée — invitation uniquement'),
        ('official', 'Officielle — vérifiée NEXUS'),
    ]
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=110, unique=True)
    description_short = models.CharField(max_length=160)
    description_long = models.TextField(max_length=5000, blank=True)
    avatar = models.ImageField(upload_to='communities/avatars/', null=True, blank=True)
    banner = models.ImageField(upload_to='communities/banners/', null=True, blank=True)
    community_type = models.CharField(max_length=20, choices=COMMUNITY_TYPES, default='public')
    domains = models.JSONField(default=list, help_text="Liste des domaines/thématiques.")
    created_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='created_communities')
    members_count = models.PositiveIntegerField(default=0)
    posts_count = models.PositiveIntegerField(default=0)
    online_count = models.PositiveIntegerField(default=0, help_text="Nombre de membres en ligne actuellement.")
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        verbose_name_plural = 'Communautés'
        ordering = ['-members_count']

    def __str__(self):
        return self.name

class Membership(models.Model):
    ROLE_CHOICES = [('guest', 'Invité'), ('member', 'Membre'), ('moderator', 'Modérateur'), ('admin', 'Administrateur'), ('creator', 'Créateur')]
    STATUS_CHOICES = [('active', 'Actif'), ('pending', 'En attente d\'approbation'), ('banned', 'Banni')]
    community = models.ForeignKey(Community, on_delete=models.CASCADE, related_name='memberships')
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='community_memberships')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='member')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    joined_at = models.DateTimeField(auto_now_add=True)
    notification_level = models.CharField(max_length=20, choices=[('all', 'Toutes'), ('important', 'Importantes'), ('none', 'Aucune')], default='important')
    class Meta:
        unique_together = ['community', 'user']
