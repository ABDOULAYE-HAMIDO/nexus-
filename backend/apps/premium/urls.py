from django.urls import path
from . import views

urlpatterns = [
    path('plans/', views.PlanListView.as_view(), name='premium_plans'),
    path('checkout/', views.CreateCheckoutView.as_view(), name='premium_checkout'),
    path('webhook/', views.WebhookView.as_view(), name='stripe_webhook'),
    path('portal/', views.CustomerPortalView.as_view(), name='customer_portal'),
    path('success/', views.CheckoutSuccessView.as_view(), name='checkout_success'),
    path('subscription/', views.MySubscriptionView.as_view(), name='my_subscription'),
    path('subscription/cancel/', views.CancelSubscriptionView.as_view(), name='cancel_subscription'),
    path('invoices/', views.InvoiceListView.as_view(), name='invoices'),
    path('payment-methods/', views.PaymentMethodListView.as_view(), name='payment_methods'),
]
