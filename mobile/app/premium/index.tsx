import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView, RefreshControl } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as WebBrowser from 'expo-web-browser'
import { AppIcon } from '@/components/ui/AppIcon'
import apiClient from '../../services/apiClient'
import { useAuthStore } from '../../store/authStore'

interface Plan {
  id: number
  name: string
  slug: string
  price_monthly: number
  price_yearly: number
  description: string
  features: string[]
  is_popular: boolean
}

interface Subscription {
  plan: string
  status: string
  current_period_end: string
  cancel_at_period_end: boolean
}

export default function PremiumScreen() {
  const user = useAuthStore((s) => s.user)
  const [plans, setPlans] = useState<Plan[]>([])
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  const fetchData = async () => {
    try {
      const [plansRes, subRes] = await Promise.all([
        apiClient.get('/premium/plans/'),
        apiClient.get('/premium/subscription/').catch(() => null),
      ])
      setPlans(plansRes.data.results || plansRes.data)
      if (subRes?.data) setSubscription(subRes.data)
    } catch {} finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleSubscribe = async (planSlug: string, interval: 'monthly' | 'yearly') => {
    setCheckoutLoading(true)
    try {
      const { data } = await apiClient.post('/premium/checkout/', {
        price_id: planSlug,
        interval,
        success_url: 'premium://success',
        cancel_url: 'premium://cancel',
      })
      if (data.url) await WebBrowser.openBrowserAsync(data.url)
    } catch {} finally {
      setCheckoutLoading(false)
    }
  }

  const handleCancel = async () => {
    try {
      await apiClient.post('/premium/subscription/cancel/')
      fetchData()
    } catch {}
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#E94560" style={{ marginTop: 48 }} />
      </SafeAreaView>
    )
  }

  const isPremium = user?.is_premium || subscription?.status === 'active'

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor="#E94560" />}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Premium</Text>
          <Text style={styles.headerSubtitle}>Débloquez toutes les fonctionnalités</Text>
        </View>

        {isPremium ? (
          <View style={styles.activeCard}>
            <AppIcon name="star" size={40} color="#F59E0B" style={styles.activeIcon} />
            <Text style={styles.activeTitle}>Vous êtes membre Premium</Text>
            {subscription?.current_period_end && (
              <Text style={styles.activeText}>
                Prochaine échéance : {new Date(subscription.current_period_end).toLocaleDateString('fr-FR')}
              </Text>
            )}
            {subscription?.cancel_at_period_end && (
              <View style={styles.cancellingBanner}>
                <Text style={styles.cancellingText}>L'abonnement se termine à la fin de la période</Text>
              </View>
            )}
            {!subscription?.cancel_at_period_end && (
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Résilier l'abonnement</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.freeCard}>
            <AppIcon name="lock-open-outline" size={40} color="#FFFFFF" style={styles.freeIcon} />
            <Text style={styles.freeTitle}>Compte Gratuit</Text>
            <Text style={styles.freeText}>Passez à Premium pour bénéficier de tous les avantages</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Nos offres</Text>
        {plans.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucun plan disponible pour le moment</Text>
          </View>
        ) : (
          plans.map((plan) => (
            <View key={plan.id} style={[styles.planCard, plan.is_popular && styles.planPopular]}>
              {plan.is_popular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularBadgeText}>Populaire</Text>
                </View>
              )}
              <Text style={styles.planName}>{plan.name}</Text>
              <Text style={styles.planPrice}>{plan.price_monthly} €<Text style={styles.planPeriod}>/mois</Text></Text>
              <Text style={styles.planPriceYearly}>{plan.price_yearly} €<Text style={styles.planPeriod}>/an</Text></Text>
              <Text style={styles.planDesc}>{plan.description}</Text>
              {plan.features?.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <AppIcon name="checkmark-circle" size={16} color="#10B981" style={styles.featureCheck} />
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
              <TouchableOpacity
                style={[styles.subscribeButton, plan.is_popular && styles.subscribeButtonPopular]}
                onPress={() => handleSubscribe(plan.slug, 'monthly')}
                disabled={checkoutLoading}
              >
                <Text style={styles.subscribeButtonText}>
                  {checkoutLoading ? 'Ouverture...' : "S'abonner"}
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  scroll: { paddingBottom: 32 },
  header: { paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#FFFFFF' },
  headerSubtitle: { color: '#6B7280', fontSize: 13, marginTop: 2 },
  activeCard: {
    margin: 16, padding: 20, backgroundColor: 'rgba(16,185,129,0.1)',
    borderRadius: 12, borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)',
    alignItems: 'center',
  },
  activeIcon: { marginBottom: 8 },
  activeTitle: { color: '#10B981', fontSize: 18, fontWeight: '700' },
  activeText: { color: '#9CA3AF', fontSize: 13, marginTop: 4 },
  cancellingBanner: { marginTop: 12, backgroundColor: 'rgba(245,158,11,0.1)', borderRadius: 8, padding: 10 },
  cancellingText: { color: '#F59E0B', fontSize: 13, textAlign: 'center' },
  cancelButton: {
    marginTop: 16, backgroundColor: 'rgba(233,69,96,0.1)',
    borderRadius: 8, padding: 12, borderWidth: 1, borderColor: 'rgba(233,69,96,0.3)',
  },
  cancelButtonText: { color: '#E94560', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  freeCard: {
    margin: 16, padding: 20, backgroundColor: '#16213E',
    borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  freeIcon: { marginBottom: 8 },
  freeTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  freeText: { color: '#9CA3AF', fontSize: 13, marginTop: 4, textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', marginHorizontal: 16, marginTop: 8, marginBottom: 12 },
  planCard: {
    marginHorizontal: 16, marginBottom: 16, padding: 20,
    backgroundColor: '#16213E', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  planPopular: { borderColor: '#E94560', borderWidth: 2 },
  popularBadge: {
    alignSelf: 'flex-start', backgroundColor: '#E94560',
    borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 12,
  },
  popularBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  planName: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  planPrice: { color: '#FFFFFF', fontSize: 28, fontWeight: '700', marginTop: 8 },
  planPriceYearly: { color: '#8B8FA3', fontSize: 16, marginTop: 2 },
  planPeriod: { color: '#6B7280', fontSize: 14, fontWeight: '400' },
  planDesc: { color: '#D1D5DB', fontSize: 13, marginTop: 8, lineHeight: 18 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  featureCheck: { marginRight: 8 },
  featureText: { color: '#9CA3AF', fontSize: 14 },
  subscribeButton: {
    marginTop: 16, backgroundColor: '#E94560', borderRadius: 8,
    padding: 14, alignItems: 'center',
  },
  subscribeButtonPopular: { backgroundColor: '#E94560' },
  subscribeButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  empty: { alignItems: 'center', marginTop: 32 },
  emptyText: { color: '#6B7280', fontSize: 14 },
})
