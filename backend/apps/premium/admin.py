from django.contrib import admin
from .models import Subscription, Invoice


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'plan', 'status', 'current_period_end', 'cancel_at_period_end']
    list_filter = ['plan', 'status']
    search_fields = ['user__username', 'user__email', 'stripe_subscription_id']
    readonly_fields = ['stripe_subscription_id', 'stripe_price_id', 'created_at', 'updated_at']

@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ['user', 'stripe_invoice_id', 'amount_paid', 'status', 'created_at']
    list_filter = ['status']
    search_fields = ['user__username', 'stripe_invoice_id']
    readonly_fields = ['stripe_invoice_id', 'amount_due', 'amount_paid', 'currency', 'invoice_pdf', 'period_start', 'period_end']
