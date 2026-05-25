import stripe
import logging
from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)

def handle_checkout_session_completed(session: dict):
    from apps.accounts.models import CustomUser
    from .models import Subscription
    customer_id = session.get('customer')
    subscription_id = session.get('subscription')
    metadata = session.get('metadata', {})
    user_id = metadata.get('nexus_user_id')
    if not user_id:
        logger.error(f"checkout.session.completed sans nexus_user_id dans metadata: {session['id']}")
        return
    try:
        user = CustomUser.objects.get(pk=user_id)
    except CustomUser.DoesNotExist:
        logger.error(f"Utilisateur introuvable pour checkout session: {session['id']}")
        return
    stripe.api_key = settings.STRIPE_SECRET_KEY
    sub = stripe.Subscription.retrieve(subscription_id)
    plan_id = sub['items']['data'][0]['price']['id']
    plan_name = _stripe_price_to_plan_name(plan_id)
    Subscription.objects.update_or_create(user=user, defaults={'plan': plan_name, 'status': sub['status'], 'stripe_subscription_id': subscription_id, 'stripe_price_id': plan_id, 'current_period_start': timezone.datetime.fromtimestamp(sub['current_period_start'], tz=timezone.utc), 'current_period_end': timezone.datetime.fromtimestamp(sub['current_period_end'], tz=timezone.utc)})
    user.is_premium = plan_name in ('premium_monthly', 'premium_yearly')
    user.is_organization = plan_name in ('organization_monthly', 'organization_yearly')
    user.save(update_fields=['is_premium', 'is_organization'])
    logger.info(f"Abonnement activé pour @{user.username}: {plan_name}")

def handle_subscription_deleted(subscription: dict):
    from .models import Subscription
    from apps.accounts.models import CustomUser
    try:
        sub = Subscription.objects.get(stripe_subscription_id=subscription['id'])
        sub.status = 'canceled'
        sub.plan = 'free'
        sub.save(update_fields=['status', 'plan'])
        CustomUser.objects.filter(pk=sub.user_id).update(is_premium=False, is_organization=False)
        logger.info(f"Abonnement annulé pour user {sub.user_id}")
    except Subscription.DoesNotExist:
        logger.warning(f"Subscription introuvable pour suppression: {subscription['id']}")

def handle_invoice_payment_succeeded(invoice: dict):
    from .models import Invoice, Subscription
    from apps.accounts.models import CustomUser

    subscription_id = invoice.get('subscription')
    customer_id = invoice.get('customer')
    stripe_invoice_id = invoice['id']

    if Invoice.objects.filter(stripe_invoice_id=stripe_invoice_id).exists():
        return

    try:
        if customer_id:
            user = CustomUser.objects.get(stripe_customer_id=customer_id)
        elif subscription_id:
            sub = Subscription.objects.get(stripe_subscription_id=subscription_id)
            user = sub.user
        else:
            logger.warning(f"invoice.payment_succeeded sans customer ni subscription: {stripe_invoice_id}")
            return

        Invoice.objects.create(
            user=user,
            stripe_invoice_id=stripe_invoice_id,
            amount_due=invoice.get('amount_due', 0),
            amount_paid=invoice.get('amount_paid', 0),
            currency=invoice.get('currency', 'eur'),
            status=invoice.get('status', 'paid'),
            invoice_pdf=invoice.get('invoice_pdf', ''),
            period_start=timezone.datetime.fromtimestamp(invoice['period_start'], tz=timezone.utc),
            period_end=timezone.datetime.fromtimestamp(invoice['period_end'], tz=timezone.utc),
        )
        logger.info(f"Facture enregistrée: {stripe_invoice_id} pour @{user.username}")
    except Exception as e:
        logger.error(f"Erreur enregistrement facture {stripe_invoice_id}: {e}")


def handle_invoice_payment_failed(invoice: dict):
    from .models import Subscription
    subscription_id = invoice.get('subscription')
    if subscription_id:
        Subscription.objects.filter(stripe_subscription_id=subscription_id).update(status='past_due')
        logger.warning(f"Paiement échoué pour subscription: {subscription_id}")

def _stripe_price_to_plan_name(price_id: str) -> str:
    from django.conf import settings
    price_map = {getattr(settings, 'STRIPE_PRICE_PREMIUM_MONTHLY', ''): 'premium_monthly', getattr(settings, 'STRIPE_PRICE_PREMIUM_YEARLY', ''): 'premium_yearly', getattr(settings, 'STRIPE_PRICE_ORG_MONTHLY', ''): 'organization_monthly', getattr(settings, 'STRIPE_PRICE_ORG_YEARLY', ''): 'organization_yearly'}
    return price_map.get(price_id, 'free')
