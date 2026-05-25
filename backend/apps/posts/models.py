"""
Modèles de l'app posts.

- Post : publication principale (10 types)
- Reaction : réaction à un post (6 types)
- Repost : repartage d'un post
- PostSave : sauvegarde d'un post dans une collection
- PollOption : option d'un sondage
- PollVote : vote sur un sondage
"""
from django.db import models
from django.utils import timezone
from apps.accounts.models import CustomUser


class Post(models.Model):
    """
    Publication principale du réseau NEXUS.
    10 types de publications possibles.
    """

    POST_TYPES = [
        ('short', 'Post court'),
        ('article', 'Article long'),
        ('question', 'Question'),
        ('debate', 'Débat'),
        ('link', 'Lien externe'),
        ('photo', 'Photo(s)'),
        ('video', 'Vidéo'),
        ('document', 'Document'),
        ('poll', 'Sondage'),
        ('event', 'Événement'),
    ]

    AUDIENCE_CHOICES = [
        ('public', 'Public'),
        ('followers', 'Mes abonnés'),
        ('community', 'Communauté seulement'),
        ('private', 'Privé'),
    ]

    STATUS_CHOICES = [
        ('draft', 'Brouillon'),
        ('published', 'Publié'),
        ('scheduled', 'Planifié'),
        ('archived', 'Archivé'),
        ('under_review', 'En cours de modération'),
        ('deleted', 'Supprimé'),
    ]

    # ── Relations ──────────────────────────────────────────────────────────
    author = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='posts'
    )
    community = models.ForeignKey(
        'communities.Community',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='posts',
        help_text="Communauté dans laquelle le post est publié (optionnel)."
    )
    parent_post = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reposts',
        help_text="Post original si c'est un repost ou une citation."
    )

    # ── Type & Contenu ─────────────────────────────────────────────────────
    post_type = models.CharField(max_length=20, choices=POST_TYPES)
    content = models.TextField(
        blank=True,
        help_text="Texte principal du post. Peut être vide pour les posts médias."
    )

    # ── Données spécifiques par type ────────────────────────────────────────
    link_url = models.URLField(blank=True, help_text="URL externe (type=link).")
    link_preview = models.JSONField(
        default=dict,
        help_text="Cache des OG tags du lien (title, description, image, site)."
    )
    event_data = models.JSONField(
        default=dict,
        help_text="Données de l'événement (date, lieu, lien inscription) pour type=event."
    )
    debate_positions = models.JSONField(
        default=dict,
        help_text="Pour type=debate : {'pour': 'texte', 'contre': 'texte'}."
    )
    location = models.JSONField(
        default=dict, blank=True,
        help_text="Localisation taggée : {'name': 'Paris', 'lat': 48.8566, 'lng': 2.3522}."
    )

    LANGUAGE_CHOICES = [
        ('fr', 'Français'),
        ('en', 'English'),
        ('ar', 'العربية'),
        ('es', 'Español'),
        ('de', 'Deutsch'),
        ('it', 'Italiano'),
        ('pt', 'Português'),
        ('ru', 'Русский'),
        ('zh', '中文'),
        ('ja', '日本語'),
    ]

    # ── Métadonnées ─────────────────────────────────────────────────────────
    language = models.CharField(max_length=10, choices=LANGUAGE_CHOICES, default='fr', help_text="Langue principale du post.")
    tags = models.JSONField(
        default=list,
        help_text="Hashtags du post."
    )
    domains = models.JSONField(
        default=list,
        help_text="Domaines intellectuels (Philosophie, IA, Droit, etc.)."
    )
    mentioned_users = models.ManyToManyField(
        CustomUser,
        related_name='mentioned_in_posts',
        blank=True
    )
    media = models.ManyToManyField(
        'media.MediaFile',
        related_name='posts',
        blank=True,
        help_text="Fichiers média attachés au post (images, vidéos, documents)."
    )

    # ── Visibilité & État ──────────────────────────────────────────────────
    audience = models.CharField(max_length=20, choices=AUDIENCE_CHOICES, default='public')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    is_pinned = models.BooleanField(default=False, help_text="Épinglé sur le profil.")
    is_archived = models.BooleanField(default=False)

    # ── Planification ──────────────────────────────────────────────────────
    scheduled_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Date/heure de publication planifiée (premium)."
    )
    published_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Date/heure de publication réelle."
    )

    # ── Compteurs dénormalisés (mis à jour par signals) ────────────────────
    # Ne JAMAIS modifier ces champs directement — passer par les signals
    reactions_count = models.PositiveIntegerField(default=0)
    comments_count = models.PositiveIntegerField(default=0)
    reposts_count = models.PositiveIntegerField(default=0)
    saves_count = models.PositiveIntegerField(default=0)
    views_count = models.PositiveIntegerField(default=0)

    # ── Timestamps ─────────────────────────────────────────────────────────
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_at']
        indexes = [
            # Index pour le feed chronologique
            models.Index(fields=['-published_at'], name='post_published_at_idx'),
            # Index pour le profil d'un auteur
            models.Index(fields=['author', '-published_at'], name='post_author_date_idx'),
            # Index pour filtrer par type
            models.Index(fields=['post_type', '-published_at'], name='post_type_date_idx'),
            # Index pour les posts d'une communauté
            models.Index(fields=['community', '-published_at'], name='post_community_date_idx'),
            # Index pour le statut
            models.Index(fields=['status', '-published_at'], name='post_status_date_idx'),
        ]
        verbose_name = 'Post'
        verbose_name_plural = 'Posts'

    def save(self, *args, **kwargs):
        if self.status == 'published' and not self.published_at:
            self.published_at = timezone.now()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.get_post_type_display()} par @{self.author.username} — {self.created_at.strftime('%Y-%m-%d %H:%M')}"


class Reaction(models.Model):
    """
    Réaction d'un utilisateur sur un post.
    6 types de réactions possibles.
    Une réaction par utilisateur par post (contrainte unique).
    """

    REACTION_TYPES = [
        ('like', '👍 Apprécier'),
        ('brilliant', '🧠 Brillant'),
        ('inspiring', '✨ Inspirant'),
        ('question', '🤔 Questionner'),
        ('support', '🤝 Soutenir'),
        ('challenge', '⚔️ Challenger'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='reactions')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='reactions')
    reaction_type = models.CharField(max_length=20, choices=REACTION_TYPES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'post']  # Un seul type de réaction par user par post
        indexes = [
            models.Index(fields=['post', 'reaction_type']),
        ]

    def __str__(self):
        return f"@{self.user.username} → {self.reaction_type} → Post #{self.post.pk}"


class PostSave(models.Model):
    """
    Sauvegarde d'un post dans la collection privée d'un utilisateur.
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='saved_posts')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='saves')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'post']


class PollOption(models.Model):
    """
    Option d'un sondage (lié à un Post de type 'poll').
    """
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='poll_options')
    text = models.CharField(max_length=100)
    order = models.PositiveSmallIntegerField(default=0)
    votes_count = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']


class PollVote(models.Model):
    """
    Vote d'un utilisateur sur une option de sondage.
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    option = models.ForeignKey(PollOption, on_delete=models.CASCADE, related_name='votes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'option']


class Tag(models.Model):
    """
    Index dédié des hashtags pour la recherche rapide.
    Peuplé via un signal post_save / post_delete sur Post.
    """
    name = models.CharField(max_length=50, unique=True)
    language = models.CharField(max_length=10, choices=Post.LANGUAGE_CHOICES, default='fr')
    post_count = models.PositiveIntegerField(default=0, help_text="Nombre de posts utilisant ce tag.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-post_count']
        indexes = [
            models.Index(fields=['name']),
            models.Index(fields=['language']),
        ]
        verbose_name = 'Tag'
        verbose_name_plural = 'Tags'

    def __str__(self):
        return f"#{self.name} ({self.post_count})"
