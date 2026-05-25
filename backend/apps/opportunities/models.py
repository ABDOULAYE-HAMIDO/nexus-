from django.db import models
from apps.accounts.models import CustomUser

class JobOffer(models.Model):
    OFFER_TYPES = [('cdi', 'CDI'), ('cdd', 'CDD'), ('stage', 'Stage / Alternance'), ('freelance', 'Freelance / Mission'), ('collaboration', 'Collaboration non-rémunérée'), ('grant', 'Bourse / Financement'), ('mentoring', 'Mentorat'), ('call', 'Appel à contributions')]
    REMOTE_CHOICES = [('full', 'Full remote'), ('hybrid', 'Hybride'), ('onsite', 'Présentiel uniquement')]
    author = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='job_offers')
    offer_type = models.CharField(max_length=20, choices=OFFER_TYPES)
    title = models.CharField(max_length=200)
    organization = models.CharField(max_length=150)
    logo = models.ImageField(upload_to='opportunities/logos/', null=True, blank=True, help_text="Logo de l'organisation.")
    description = models.TextField(max_length=5000)
    skills_required = models.JSONField(default=list)
    education_level = models.CharField(max_length=50, blank=True)
    location = models.CharField(max_length=150, blank=True)
    remote = models.CharField(max_length=20, choices=REMOTE_CHOICES, default='hybrid')
    salary = models.CharField(max_length=100, blank=True)
    deadline = models.DateField(null=True, blank=True)
    apply_url = models.URLField(blank=True, help_text="URL externe de candidature (optionnel si candidature intégrée).")
    positions_count = models.PositiveSmallIntegerField(default=1)
    is_active = models.BooleanField(default=True)
    views_count = models.PositiveIntegerField(default=0)
    applications_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        ordering = ['-created_at']
        indexes = [models.Index(fields=['offer_type', '-created_at']), models.Index(fields=['is_active', '-created_at'])]
    def __str__(self):
        return self.title

class Application(models.Model):
    STATUS_CHOICES = [('sent', 'Envoyée'), ('viewed', 'Vue'), ('reviewing', 'En cours d\'examen'), ('shortlisted', 'Retenu(e)'), ('rejected', 'Refusé(e)'), ('accepted', 'Accepté(e)')]
    offer = models.ForeignKey(JobOffer, on_delete=models.CASCADE, related_name='applications')
    applicant = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='applications')
    cover_letter = models.TextField(max_length=3000, blank=True)
    cv_url = models.URLField(blank=True)
    portfolio_url = models.URLField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='sent')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        unique_together = ['offer', 'applicant']

class SavedOffer(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='saved_offers')
    offer = models.ForeignKey(JobOffer, on_delete=models.CASCADE, related_name='saved_by')
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        unique_together = ['user', 'offer']

class JobAlert(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='job_alerts')
    keywords = models.JSONField(default=list)
    offer_types = models.JSONField(default=list)
    location = models.CharField(max_length=150, blank=True)
    remote_only = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
