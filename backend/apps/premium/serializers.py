from rest_framework import serializers
from .models import Invoice


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = ['id', 'stripe_invoice_id', 'amount_due', 'amount_paid', 'currency', 'status', 'invoice_pdf', 'period_start', 'period_end', 'created_at']
        read_only_fields = fields
