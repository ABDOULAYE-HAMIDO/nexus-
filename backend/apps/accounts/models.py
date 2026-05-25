"""
Modèles de l'app accounts.

Contient :
- CustomUser : modèle utilisateur principal (remplace django.contrib.auth.User)
- UserProfile : profil étendu lié OneToOne à CustomUser
- UserFollowing : table pivot des abonnements (utilisée aussi dans apps/follows/)
"""
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.utils.translation import gettext_lazy as _
from apps.media.validators import validate_image_format, validate_avatar_size, validate_banner_size
from .managers import CustomUserManager
import uuid


class CustomUser(AbstractBaseUser, PermissionsMixin):
    """
    Modèle utilisateur principal de NEXUS.

    L'email est l'identifiant de connexion (USERNAME_FIELD).
    Le username est le @handle public unique.
    """

    # ── Identifiants ───────────────────────────────────────────────────────
    email = models.EmailField(
        _('adresse email'),
        unique=True,
        help_text="Utilisé pour la connexion et les notifications."
    )
    username = models.CharField(
        _('@username'),
        max_length=30,
        unique=True,
        help_text="Handle public unique. 3-30 caractères, lettres/chiffres/tirets seulement."
    )

    # ── État du compte ─────────────────────────────────────────────────────
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_verified = models.BooleanField(
        default=False,
        help_text="True si l'email a été confirmé."
    )
    is_premium = models.BooleanField(
        default=False,
        help_text="True si l'utilisateur a un abonnement Premium actif."
    )
    is_organization = models.BooleanField(
        default=False,
        help_text="True si l'utilisateur est une organisation (plan Organisation)."
    )

    # ── Stripe ─────────────────────────────────────────────────────────────
    stripe_customer_id = models.CharField(
        max_length=100,
        blank=True,
        help_text="ID du customer Stripe. Créé à l'inscription."
    )

    # ── Expo Push Notifications (mobile) ──────────────────────────────────
    expo_push_token = models.CharField(
        max_length=200,
        blank=True,
        help_text="Token Expo pour les push notifications mobile."
    )

    # ── Dates ──────────────────────────────────────────────────────────────
    date_joined = models.DateTimeField(auto_now_add=True)
    last_login = models.DateTimeField(null=True, blank=True)

    # ── Configuration Django Auth ──────────────────────────────────────────
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    objects = CustomUserManager()

    class Meta:
        verbose_name = _('utilisateur')
        verbose_name_plural = _('utilisateurs')
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['username']),
        ]

    def __str__(self):
        return f"{self.username} <{self.email}>"

    @property
    def display_name(self):
        """Retourne le nom d'affichage depuis le profil ou le username."""
        try:
            return self.profile.display_name or self.username
        except UserProfile.DoesNotExist:
            return self.username


class UserProfile(models.Model):
    """
    Profil étendu de l'utilisateur.
    Lié OneToOne à CustomUser.
    Contient toutes les informations de profil public.
    Créé automatiquement via signal post_save sur CustomUser.
    """

    VISIBILITY_CHOICES = [
        ('public', 'Tout le monde'),
        ('members', 'Membres NEXUS'),
        ('followers', 'Mes abonnés'),
        ('private', 'Moi seul'),
    ]

    MSG_PERMISSION_CHOICES = [
        ('everyone', 'Tout le monde'),
        ('followers', 'Mes abonnés'),
        ('none', 'Personne'),
    ]

    EDUCATION_LEVEL_CHOICES = [
        ('autodidact', 'Autodidacte'),
        ('bac', 'Bac'),
        ('bac2', 'Bac+2'),
        ('bac3', 'Bac+3 (Licence)'),
        ('bac5', 'Bac+5 (Master)'),
        ('bac8', 'Bac+8 (Doctorat)'),
        ('postdoc', 'Post-Doctorat'),
    ]

    # ── Relation principale ────────────────────────────────────────────────
    user = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    # ── Identité ───────────────────────────────────────────────────────────
    first_name = models.CharField(max_length=50, blank=True)
    last_name = models.CharField(max_length=50, blank=True)
    display_name = models.CharField(
        max_length=100,
        blank=True,
        help_text="Nom d'affichage calculé ou saisi manuellement."
    )
    bio_short = models.CharField(
        max_length=160,
        blank=True,
        help_text="Biographie courte — affichée dans les résultats de recherche."
    )
    bio_long = models.TextField(
        max_length=1000,
        blank=True,
        help_text="Biographie longue — visible sur la page profil."
    )
    headline = models.CharField(
        max_length=80,
        blank=True,
        help_text="Titre professionnel. Ex: 'Data Scientist | Philosophe'."
    )

    # ── Médias ─────────────────────────────────────────────────────────────
    avatar = models.ImageField(
        upload_to='avatars/',
        null=True,
        blank=True,
        validators=[validate_image_format, validate_avatar_size],
        help_text="Photo de profil. Redimensionnée à 400×400px. Formats: JPG, PNG, WebP, GIF. Max 2 Mo."
    )
    banner = models.ImageField(
        upload_to='banners/',
        null=True,
        blank=True,
        validators=[validate_image_format, validate_banner_size],
        help_text="Bannière de profil. Ratio 3:1. Formats: JPG, PNG, WebP. Max 5 Mo."
    )

    # ── Localisation & Web ─────────────────────────────────────────────────
    location = models.CharField(max_length=100, blank=True)
    website = models.URLField(blank=True)

    # ── Informations personnelles ──────────────────────────────────────────
    birth_date = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=50, blank=True)
    pronouns = models.CharField(max_length=30, blank=True)
    language = models.CharField(max_length=10, default='fr')

    # ── Parcours ───────────────────────────────────────────────────────────
    education_level = models.CharField(
        max_length=20,
        choices=EDUCATION_LEVEL_CHOICES,
        blank=True
    )
    expertise_domains = models.JSONField(
        default=list,
        help_text="Liste des domaines d'expertise. Max 5."
    )
    skills = models.JSONField(
        default=list,
        help_text="Liste de compétences/skills. Max 20."
    )
    languages_spoken = models.JSONField(
        default=list,
        help_text="Liste de langues parlées. Max 10."
    )

    # ── Liens sociaux ──────────────────────────────────────────────────────
    linkedin_url = models.URLField(blank=True)
    twitter_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    youtube_url = models.URLField(blank=True)
    researchgate_url = models.URLField(blank=True)
    custom_link_1_label = models.CharField(max_length=50, blank=True)
    custom_link_1_url = models.URLField(blank=True)
    custom_link_2_label = models.CharField(max_length=50, blank=True)
    custom_link_2_url = models.URLField(blank=True)

    # ── Compteurs dénormalisés (mis à jour par signals) ───────────────────
    followers_count = models.PositiveIntegerField(default=0)
    following_count = models.PositiveIntegerField(default=0)
    posts_count = models.PositiveIntegerField(default=0)

    # ── Parcours (suite) ────────────────────────────────────────────────────
    institutions = models.JSONField(
        default=list,
        help_text="Liste des établissements fréquentés."
    )
    publications = models.JSONField(
        default=list,
        help_text="Liste des publications/travaux : [{title, link, year, type}]."
    )
    educations = models.JSONField(
        default=list,
        help_text="Liste des formations : [{school, degree, field, start_year, end_year}]."
    )
    experiences = models.JSONField(
        default=list,
        help_text="Liste des expériences : [{title, company, start_date, end_date, is_current, description}]."
    )

    # ── Confidentialité ────────────────────────────────────────────────────
    FOLLOWERS_VISIBILITY_CHOICES = [
        ('public', 'Tout le monde'),
        ('followers', 'Mes abonnés'),
        ('private', 'Moi seul'),
    ]
    ACTIVITY_VISIBILITY_CHOICES = [
        ('public', 'Tout le monde'),
        ('followers', 'Mes abonnés'),
        ('private', 'Moi seul'),
    ]
    profile_visibility = models.CharField(
        max_length=20,
        choices=VISIBILITY_CHOICES,
        default='public'
    )
    followers_visibility = models.CharField(
        max_length=20,
        choices=FOLLOWERS_VISIBILITY_CHOICES,
        default='public'
    )
    activity_visibility = models.CharField(
        max_length=20,
        choices=ACTIVITY_VISIBILITY_CHOICES,
        default='public'
    )
    allow_messages = models.CharField(
        max_length=20,
        choices=MSG_PERMISSION_CHOICES,
        default='followers'
    )
    show_online_status = models.BooleanField(default=True)
    allow_search_indexing = models.BooleanField(default=True)

    # ── Apparence ──────────────────────────────────────────────────────────
    accent_color = models.CharField(max_length=7, default='#E94560')
    NAME_FONT_CHOICES = [
        ('playfair', 'Playfair Display'),
        ('georgia', 'Georgia'),
        ('inter', 'Inter'),
    ]
    name_font = models.CharField(
        max_length=20,
        choices=NAME_FONT_CHOICES,
        default='playfair'
    )
    profile_layout = models.CharField(
        max_length=20,
        choices=[('classic', 'Classique'), ('grid', 'Grille'), ('magazine', 'Magazine')],
        default='classic'
    )
    THEME_CHOICES = [
        ('system', 'Identique au site'),
        ('dark', 'Sombre fixe'),
        ('light', 'Clair fixe'),
    ]
    theme = models.CharField(
        max_length=10,
        choices=THEME_CHOICES,
        default='system'
    )

    # ── 2FA (TOTP) ──────────────────────────────────────────────────────────
    totp_secret = models.CharField(
        max_length=64,
        blank=True,
        help_text="Secret TOTP pour l'authentification à deux facteurs. Vide si 2FA désactivée."
    )
    totp_enabled = models.BooleanField(
        default=False,
        help_text="True si l'authentification à deux facteurs est activée."
    )

    # ── Timestamps ─────────────────────────────────────────────────────────
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _('profil utilisateur')
        verbose_name_plural = _('profils utilisateurs')

    def __str__(self):
        return f"Profil de {self.user.username}"

    def save(self, *args, **kwargs):
        # Calcule display_name si vide
        if not self.display_name and (self.first_name or self.last_name):
            self.display_name = f"{self.first_name} {self.last_name}".strip()
        super().save(*args, **kwargs)


class DeviceSession(models.Model):
    """
    Session d'appareil connecté via JWT.
    Permet à l'utilisateur de voir et révoquer ses sessions actives.
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='device_sessions')
    device_name = models.CharField(max_length=255, help_text="Nom de l'appareil/navigateur")
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    location = models.CharField(max_length=255, blank=True, default='')
    last_active = models.DateTimeField(auto_now=True)
    is_current = models.BooleanField(default=False)
    jti = models.CharField(max_length=255, unique=True, null=True, blank=True, help_text="JWT ID du refresh token")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = _('session appareil')
        verbose_name_plural = _('sessions appareils')
        ordering = ['-last_active']

    def __str__(self):
        return f"{self.device_name} — {self.user.username}"
