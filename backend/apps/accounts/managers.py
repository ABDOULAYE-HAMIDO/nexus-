"""
Manager personnalisé pour CustomUser.
Gère la création d'utilisateurs standards et de superusers.
"""
from django.contrib.auth.base_user import BaseUserManager


class CustomUserManager(BaseUserManager):
    """
    Manager personnalisé où l'email est l'identifiant unique
    à la place du username (qui reste obligatoire mais sert de @handle public).
    """

    def create_user(self, email: str, username: str, password: str = None, **extra_fields):
        """
        Crée et sauvegarde un utilisateur avec l'email, le username et le mot de passe.
        """
        if not email:
            raise ValueError("L'adresse email est obligatoire.")
        if not username:
            raise ValueError("Le @username est obligatoire.")

        email = self.normalize_email(email)
        username = username.lower().strip()

        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email: str, username: str, password: str = None, **extra_fields):
        """
        Crée un superuser avec tous les droits.
        """
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_verified', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError("Le superuser doit avoir is_staff=True.")
        if extra_fields.get('is_superuser') is not True:
            raise ValueError("Le superuser doit avoir is_superuser=True.")

        return self.create_user(email, username, password, **extra_fields)
