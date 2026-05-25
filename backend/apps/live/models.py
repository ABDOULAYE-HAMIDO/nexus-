from django.db import models
from apps.accounts.models import CustomUser

class LiveStream(models.Model):
    STATUSES = [('pending', 'Pending'), ('live', 'En direct'), ('ended', 'Terminé')]
    AUDIENCES = [('PUBLIC', 'Public'), ('FOLLOWERS', 'Abonnés'), ('PRIVATE', 'Privé')]
    streamer = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='lives')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, max_length=500)
    status = models.CharField(max_length=20, choices=STATUSES, default='pending')
    audience = models.CharField(max_length=20, choices=AUDIENCES, default='PUBLIC')
    viewer_count = models.PositiveIntegerField(default=0)
    replay_url = models.URLField(blank=True)
    started_at = models.DateTimeField(null=True)
    ended_at = models.DateTimeField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)


class VideoRoom(models.Model):
    STATUSES = [('scheduled', 'Planifié'), ('waiting', 'En attente'), ('active', 'En cours'), ('ended', 'Terminé')]
    host = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='hosted_rooms')
    participants = models.ManyToManyField(CustomUser, related_name='video_rooms', blank=True)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, max_length=1000)
    scheduled_at = models.DateTimeField(null=True, blank=True, help_text="Date/heure planifiée pour le webinaire")
    max_participants = models.PositiveSmallIntegerField(default=50, help_text="0 = illimité")
    status = models.CharField(max_length=20, choices=STATUSES, default='waiting')
    created_at = models.DateTimeField(auto_now_add=True)
    ended_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.name} ({self.host.username})"
