import React from 'react'
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function LegalScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mentions légales</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Section title="1. Éditeur de la plateforme">
          <Text style={styles.text}>
            NEXUS Intellectuel est une plateforme éditée par la société NEXUS SAS, au capital de 10 000 €,
            immatriculée au RCS de Paris sous le numéro 123 456 789.
          </Text>
          <Text style={styles.text}>
            Siège social : 12 Rue de la République, 75001 Paris, France
          </Text>
          <Text style={styles.text}>
            Email : contact@nexus-intellectuel.app
          </Text>
        </Section>

        <Section title="2. Directeur de la publication">
          <Text style={styles.text}>
            Le directeur de la publication est le Président de NEXUS SAS.
          </Text>
        </Section>

        <Section title="3. Hébergement">
          <Text style={styles.text}>
            La plateforme est hébergée par OVH SAS, 2 Rue Kellermann, 59100 Roubaix, France.
            Données backend hébergées sur des serveurs situés en France (Région Paris).
          </Text>
        </Section>

        <Section title="4. Propriété intellectuelle">
          <Text style={styles.text}>
            L'ensemble des contenus publiés sur NEXUS Intellectuel (textes, images, vidéos, logos, marques)
            est protégé par le droit d'auteur et le droit des marques. Toute reproduction ou représentation
            sans autorisation préalable est interdite.
          </Text>
          <Text style={styles.text}>
            Les utilisateurs conservent les droits sur leurs contenus publiés mais accordent à NEXUS
            une licence non-exclusive pour l'affichage et la distribution sur la plateforme.
          </Text>
        </Section>

        <Section title="5. Protection des données (RGPD)">
          <Text style={styles.text}>
            Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez
            d'un droit d'accès, de rectification, de suppression et de portabilité de vos données.
          </Text>
          <Text style={styles.text}>
            Vous pouvez exercer ces droits depuis les paramètres de votre compte ou en nous contactant
            à dpo@nexus-intellectuel.app.
          </Text>
          <Text style={styles.text}>
            Nos données de contact DPO : NEXUS SAS, à l'attention du DPO, 12 Rue de la République,
            75001 Paris, France.
          </Text>
        </Section>

        <Section title="6. Responsabilité">
          <Text style={styles.text}>
            NEXUS Intellectuel agit en tant qu'hébergeur de contenu au sens de la loi n°2004-575 du
            21 juin 2004 pour la confiance dans l'économie numérique. Nous ne sommes pas responsables
            des contenus publiés par les utilisateurs, mais nous nous engageons à retirer tout contenu
            illicite signalé.
          </Text>
        </Section>

        <Text style={styles.footer}>
          Dernière mise à jour : Mai 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A1A2E' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  scroll: { padding: 16, paddingBottom: 40 },
  section: { marginBottom: 24 },
  sectionTitle: { color: '#E94560', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  text: { color: '#9CA3AF', fontSize: 13, lineHeight: 20, marginBottom: 8 },
  footer: { color: '#4B5563', fontSize: 12, textAlign: 'center', marginTop: 16 },
})
