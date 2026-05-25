import React from 'react'
import { View, Text, StyleSheet, ScrollView, Linking, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const FAQ_ITEMS = [
  { q: 'Comment créer un compte ?', a: 'Téléchargez l\'application, appuyez sur "S\'inscrire" et remplissez le formulaire avec votre email, un nom d\'utilisateur et un mot de passe.' },
  { q: 'Comment réinitialiser mon mot de passe ?', a: 'Sur l\'écran de connexion, appuyez sur "Mot de passe oublié" et suivez les instructions envoyées à votre email.' },
  { q: 'Comment suivre quelqu\'un ?', a: 'Visitez le profil de la personne et appuyez sur le bouton "Suivre" à côté de son nom.' },
  { q: 'Comment créer une communauté ?', a: 'Depuis l\'onglet Communautés, appuyez sur "+ Créer" et remplissez les informations requises.' },
  { q: 'Comment passer en Premium ?', a: 'Allez dans Paramètres > Premium et choisissez le plan qui vous convient.' },
  { q: 'Comment signaler un contenu ?', a: 'Appuyez sur le menu ⋯ d\'un post ou d\'un commentaire, puis sélectionnez "Signaler".' },
  { q: 'L\'application est-elle gratuite ?', a: 'Oui, l\'inscription et les fonctionnalités de base sont gratuites. Un abonnement Premium optionnel débloque des fonctionnalités avancées.' },
  { q: 'Comment contacter le support ?', a: 'Envoyez un email à support@nexus-intellectuel.app. Nous répondons sous 24-48h.' },
]

export default function HelpScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Aide</Text>
        <Text style={styles.headerSubtitle}>Questions fréquentes</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {FAQ_ITEMS.map((item, i) => (
          <View key={i} style={styles.faqItem}>
            <Text style={styles.faqQuestion}>{item.q}</Text>
            <Text style={styles.faqAnswer}>{item.a}</Text>
          </View>
        ))}
        <View style={styles.contactCard}>
          <Text style={styles.contactTitle}>Besoin d'aide supplémentaire ?</Text>
          <Text style={styles.contactText}>Notre équipe de support est là pour vous aider</Text>
          <TouchableOpacity style={styles.contactButton} onPress={() => Linking.openURL('mailto:support@nexus-intellectuel.app')}>
            <Text style={styles.contactButtonText}>Contacter le support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  headerSubtitle: { color: '#6B7280', fontSize: 13, marginTop: 2 },
  scroll: { padding: 16, paddingBottom: 32 },
  faqItem: {
    backgroundColor: '#16213E', borderRadius: 10, padding: 16,
    marginBottom: 10,
  },
  faqQuestion: { color: '#FFFFFF', fontSize: 15, fontWeight: '600', marginBottom: 6 },
  faqAnswer: { color: '#9CA3AF', fontSize: 13, lineHeight: 19 },
  contactCard: {
    marginTop: 16, backgroundColor: 'rgba(233,69,96,0.08)',
    borderRadius: 12, padding: 20, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(233,69,96,0.2)',
  },
  contactTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  contactText: { color: '#9CA3AF', fontSize: 13, marginTop: 4, textAlign: 'center' },
  contactButton: {
    marginTop: 16, backgroundColor: '#E94560', borderRadius: 8,
    padding: 14, paddingHorizontal: 24,
  },
  contactButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
})
