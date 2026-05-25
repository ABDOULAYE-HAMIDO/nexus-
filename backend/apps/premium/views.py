import stripe
import json
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from .models import Subscription, Invoice
from .serializers import InvoiceSerializer
from .webhooks import handle_checkout_session_completed, handle_subscription_deleted, handle_invoice_payment_failed, handle_invoice_payment_succeeded
import logging

logger = logging.getLogger(__name__)
stripe.api_key = settings.STRIPE_SECRET_KEY

class CreateCheckoutView(APIView):
    permission_classes = [IsAuthenticated]
    PLAN_PRICE_MAP = {'premium_monthly': 'STRIPE_PRICE_PREMIUM_MONTHLY', 'premium_yearly': 'STRIPE_PRICE_PREMIUM_YEARLY', 'organization_monthly': 'STRIPE_PRICE_ORG_MONTHLY', 'organization_yearly': 'STRIPE_PRICE_ORG_YEARLY'}
    def post(self, request):
        plan = request.data.get('plan')
        if plan not in self.PLAN_PRICE_MAP:
            return Response({'error': 'Plan invalide.'}, status=status.HTTP_400_BAD_REQUEST)
        price_id = getattr(settings, self.PLAN_PRICE_MAP[plan], None)
        if not price_id:
            return Response({'error': 'Configuration Stripe manquante.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        user = request.user
        if not user.stripe_customer_id:
            return Response({'error': 'Customer Stripe non initialisé.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        try:
            session = stripe.checkout.Session.create(customer=user.stripe_customer_id, payment_method_types=['card'], mode='subscription', line_items=[{'price': price_id, 'quantity': 1}], success_url=f"{settings.FRONTEND_URL}/premium/success?session_id={{CHECKOUT_SESSION_ID}}", cancel_url=f"{settings.FRONTEND_URL}/premium", metadata={'nexus_user_id': user.pk, 'plan': plan})
            return Response({'checkout_url': session.url})
        except stripe.error.StripeError as e:
            logger.error(f"Erreur Stripe checkout: {e}")
            return Response({'error': 'Erreur Stripe.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@method_decorator(csrf_exempt, name='dispatch')
class WebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    HANDLED_EVENTS = {'checkout.session.completed': handle_checkout_session_completed, 'customer.subscription.deleted': handle_subscription_deleted, 'invoice.payment_succeeded': handle_invoice_payment_succeeded, 'invoice.payment_failed': handle_invoice_payment_failed}
    def post(self, request):
        payload = request.body
        sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')
        try:
            event = stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
        except ValueError:
            logger.error("Payload Stripe invalide")
            return Response({'error': 'Invalid payload'}, status=400)
        except stripe.error.SignatureVerificationError:
            logger.error("Signature Stripe invalide")
            return Response({'error': 'Invalid signature'}, status=400)
        event_type = event['type']
        handler = self.HANDLED_EVENTS.get(event_type)
        if handler:
            try:
                handler(event['data']['object'])
            except Exception as e:
                logger.error(f"Erreur handler webhook {event_type}: {e}")
                return Response({'error': 'Handler error'}, status=500)
        return Response({'status': 'ok'})

class PlanListView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        plans = [
            {'id': 'free', 'name': 'Free', 'price': 0, 'features': ['Posts illimités', '20 messages/jour', '5 communautés', 'Upload 50 Mo']},
            {'id': 'premium_monthly', 'name': 'Premium Mensuel', 'price': 9.99, 'interval': 'month', 'features': ['Tout du Free', 'Messages illimités', '30 communautés', 'Upload 2 Go', 'Badge ★', 'Messages éphémères', 'Stats avancées']},
            {'id': 'premium_yearly', 'name': 'Premium Annuel', 'price': 99.99, 'interval': 'year', 'features': ['Tout du Premium Mensuel', 'Économisez 20%', 'Upload 5 Go', 'Support prioritaire']},
            {'id': 'organization_monthly', 'name': 'Organisation Mensuel', 'price': 29.99, 'interval': 'month', 'features': ['Tout du Premium', 'Communautés illimitées', 'Upload 10 Go', 'Logo personnalisé', 'Priorité recherche']},
            {'id': 'organization_yearly', 'name': 'Organisation Annuel', 'price': 299.99, 'interval': 'year', 'features': ['Tout du Premium Annuel', 'Économisez 17%', 'Upload 50 Go', 'API accès', 'Support dédié']},
        ]
        return Response(plans)

class CustomerPortalView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        try:
            session = stripe.billing_portal.Session.create(customer=request.user.stripe_customer_id, return_url=f"{settings.FRONTEND_URL}/settings/subscription")
            return Response({'portal_url': session.url})
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class CheckoutSuccessView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        return Response({'status': 'success'})

class MySubscriptionView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        sub = Subscription.objects.filter(user=request.user, status='active').first()
        if not sub:
            return Response({'has_subscription': False, 'is_premium': request.user.is_premium, 'is_organization': request.user.is_organization})
        return Response({
            'has_subscription': True,
            'plan': sub.plan,
            'status': sub.status,
            'current_period_end': sub.current_period_end,
            'cancel_at_period_end': sub.cancel_at_period_end,
            'is_premium': request.user.is_premium,
            'is_organization': request.user.is_organization,
        })


class CancelSubscriptionView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        sub = Subscription.objects.filter(user=request.user, status='active').first()
        if not sub or not sub.stripe_subscription_id:
            return Response({'error': 'Aucun abonnement actif trouvé.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            stripe.Subscription.modify(sub.stripe_subscription_id, cancel_at_period_end=True)
            sub.cancel_at_period_end = True
            sub.save(update_fields=['cancel_at_period_end'])
            return Response({'status': 'cancelled_at_period_end', 'current_period_end': sub.current_period_end})
        except stripe.error.StripeError as e:
            logger.error(f"Erreur Stripe annulation: {e}")
            return Response({'error': 'Erreur lors de l\'annulation.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class InvoiceListView(APIView):
    """
    GET /api/v1/premium/invoices/
    Retourne l'historique des factures de l'utilisateur connecté.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        invoices = Invoice.objects.filter(user=request.user)
        serializer = InvoiceSerializer(invoices, many=True)
        return Response(serializer.data)


class PaymentMethodListView(APIView):
    """
    GET /api/v1/premium/payment-methods/
    Retourne les moyens de paiement Stripe de l'utilisateur connecté.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        customer_id = request.user.stripe_customer_id
        if not customer_id:
            return Response([])
        try:
            methods = stripe.PaymentMethod.list(
                customer=customer_id,
                type='card',
            )
            result = []
            for pm in methods.data:
                card = pm.card
                result.append({
                    'id': pm.id,
                    'brand': card.brand,
                    'last4': card.last4,
                    'exp_month': card.exp_month,
                    'exp_year': card.exp_year,
                    'is_default': pm.metadata.get('is_default', False),
                })
            return Response(result)
        except stripe.error.StripeError as e:
            logger.error(f"Erreur Stripe list payment methods: {e}")
            return Response([])
