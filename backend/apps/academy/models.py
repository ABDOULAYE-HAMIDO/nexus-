from django.db import models
from apps.accounts.models import CustomUser

class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=110, unique=True)
    icon = models.CharField(max_length=50, blank=True, help_text="Nom de l'icône Lucide")
    description = models.CharField(max_length=300, blank=True)
    color = models.CharField(max_length=30, blank=True, help_text="Classe Tailwind, ex: text-accent-red")
    order = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Catégories'
        ordering = ['order']

    def __str__(self):
        return self.name


class Course(models.Model):
    DIFFICULTY_CHOICES = [
        ('beginner', 'Débutant'),
        ('intermediate', 'Intermédiaire'),
        ('advanced', 'Avancé'),
    ]
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='courses')
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=210, unique=True)
    description_short = models.CharField(max_length=300)
    description_long = models.TextField(max_length=10000, blank=True)
    content_type = models.CharField(max_length=20, choices=[('article', 'Article'), ('video', 'Cours vidéo'), ('guide', 'Guide'), ('certification', 'Certification')])
    thumbnail = models.ImageField(upload_to='academy/thumbnails/', null=True, blank=True)
    video_url = models.URLField(blank=True)
    duration_minutes = models.PositiveIntegerField(default=0)
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='beginner')
    author = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='authored_courses')
    is_published = models.BooleanField(default=False)
    enrollment_count = models.PositiveIntegerField(default=0)
    rating_avg = models.FloatField(default=0.0)
    tags = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class Enrollment(models.Model):
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='enrollments')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='enrollments')
    progress_pct = models.PositiveSmallIntegerField(default=0)
    completed = models.BooleanField(default=False)
    certificate_url = models.URLField(blank=True)
    enrolled_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ['user', 'course']

    def __str__(self):
        return f"{self.user.username} → {self.course.title}"
