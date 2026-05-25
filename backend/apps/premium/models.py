from django.db import models
from apps.accounts.models import CustomUser

class Subscription(models.Model):
    PLAN_CHOICES = [('free', 'Gratuit'), ('premium_monthly', 'Premium Mensuel'), ('premium_yearly', 'Premium Annuel'), ('organization_monthly', 'Organisation Mensuel'), ('organization_yearly', 'Organisation Annuel')]
    STATUS_CHOICES = [('active', 'Actif'), ('past_due', 'Paiement en retard'), ('canceled', 'Annulé'), ('unpaid', 'Non payé'), ('trialing', 'Période d\'essai')]
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='subscription')
    plan = models.CharField(max_length=30, choices=PLAN_CHOICES, default='free')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    stripe_subscription_id = models.CharField(max_length=100, blank=True)
    stripe_price_id = models.CharField(max_length=100, blank=True)
    current_period_start = models.DateTimeField(null=True, blank=True)
    current_period_end = models.DateTimeField(null=True, blank=True)
    cancel_at_period_end = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def is_premium(self) -> bool:
        return self.status == 'active' and self.plan in ('premium_monthly', 'premium_yearly', 'organization_monthly', 'organization_yearly')

    @property
    def is_organization(self) -> bool:
        return self.status == 'active' and self.plan in ('organization_monthly', 'organization_yearly')

    def is_active(self) -> bool:
        return self.status == 'active'

    def __str__(self):
        return f"{self.user.username} - {self.plan}"


class Invoice(models.Model):
    """
    Facture Stripe stockée localement pour l'historique de facturation.
    Synchronisée via le webhook invoice.payment_succeeded.
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='invoices')
    stripe_invoice_id = models.CharField(max_length=100, unique=True)
    amount_due = models.IntegerField(help_text="Montant en centimes")
    amount_paid = models.IntegerField(help_text="Montant payé en centimes")
    currency = models.CharField(max_length=3, default='eur')
    status = models.CharField(max_length=20, choices=[
        ('draft', 'Brouillon'),
        ('open', 'En attente'),
        ('paid', 'Payée'),
        ('uncollectible', 'Irrecouvrable'),
        ('void', 'Annulée'),
    ], default='paid')
    invoice_pdf = models.URLField(blank=True, help_text="Lien PDF Stripe")
    period_start = models.DateTimeField()
    period_end = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'facture'
        verbose_name_plural = 'factures'
        ordering = ['-created_at']

    def __str__(self):
        return f"Facture {self.stripe_invoice_id} — {self.user.username}"
