import { useState } from 'react'
import { useThemeStore } from '@/store/themeStore'
import { Palette, Type, Globe, SwatchBook, Layout, Eye } from 'lucide-react'

type FontSize = 'small' | 'normal' | 'large' | 'xlarge'
type Lang = 'fr' | 'en' | 'ar' | 'es' | 'de'
type DisplayFont = 'playfair' | 'georgia' | 'inter'
type ProfileLayout = 'classic' | 'grid' | 'magazine'

const accentColors = [
  { name: 'Rouge', value: '#E94560' },
  { name: 'Bleu', value: '#0F3460' },
  { name: 'Vert', value: '#38A169' },
  { name: 'Violet', value: '#805AD5' },
  { name: 'Orange', value: '#ED8936' },
  { name: 'Teal', value: '#319795' },
  { name: 'Rose', value: '#D53F8C' },
]

export default function AppearanceSection() {
  const { theme, setTheme } = useThemeStore()
  const [fontSize, setFontSize] = useState<FontSize>('normal')
  const [language, setLanguage] = useState<Lang>('fr')
  const [accentColor, setAccentColor] = useState('#E94560')
  const [displayFont, setDisplayFont] = useState<DisplayFont>('playfair')
  const [profileLayout, setProfileLayout] = useState<ProfileLayout>('classic')
  const [accessibilityMode, setAccessibilityMode] = useState(false)

  const SelectField = ({ label, value, onChange, options }: {
    label: string
    value: string
    onChange: (v: string) => void
    options: { value: string; label: string }[]
  }) => (
    <div className="flex items-center justify-between py-3">
      <span className="text-text-primary text-sm">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-primary-dark text-text-primary border border-[rgba(255,255,255,0.08)] rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-accent-red transition-colors cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )

  const ToggleField = ({ label, description, enabled, onChange }: {
    label: string
    description?: string
    enabled: boolean
    onChange: (v: boolean) => void
  }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <span className="text-text-primary text-sm">{label}</span>
        {description && <p className="text-text-secondary text-xs mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          enabled ? 'bg-accent-red' : 'bg-[rgba(255,255,255,0.15)]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
            enabled ? 'translate-x-5' : ''
          }`}
        />
      </button>
    </div>
  )

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-display font-bold text-text-primary mb-1">Apparence</h2>
        <p className="text-sm text-text-secondary">Personnalisez l'apparence de votre interface</p>
      </div>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Palette size={18} className="text-accent-red" />
          Thème
        </h3>
        <SelectField
          label="Thème de l'interface"
          value={theme}
          onChange={(v) => setTheme(v as 'dark' | 'light' | 'sepia')}
          options={[
            { value: 'dark', label: 'Sombre' },
            { value: 'light', label: 'Clair' },
            { value: 'sepia', label: 'Lecture' },
          ]}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Type size={18} className="text-accent-red" />
          Taille de police
        </h3>
        <SelectField
          label="Taille du texte"
          value={fontSize}
          onChange={(v) => setFontSize(v as FontSize)}
          options={[
            { value: 'small', label: 'Petite' },
            { value: 'normal', label: 'Normale' },
            { value: 'large', label: 'Grande' },
            { value: 'xlarge', label: 'Très grande' },
          ]}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Globe size={18} className="text-accent-red" />
          Langue
        </h3>
        <SelectField
          label="Langue de l'interface"
          value={language}
          onChange={(v) => setLanguage(v as Lang)}
          options={[
            { value: 'fr', label: 'Français' },
            { value: 'en', label: 'English' },
            { value: 'ar', label: 'العربية' },
            { value: 'es', label: 'Español' },
            { value: 'de', label: 'Deutsch' },
          ]}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <SwatchBook size={18} className="text-accent-red" />
          Couleur d'accentuation
        </h3>
        <div className="flex gap-3 flex-wrap">
          {accentColors.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setAccentColor(c.value)}
              className={`w-8 h-8 rounded-full transition-all ${
                accentColor === c.value ? 'ring-2 ring-white ring-offset-2 ring-offset-secondary-dark scale-110' : ''
              }`}
              style={{ backgroundColor: c.value }}
              title={c.name}
              aria-label={`Couleur ${c.name}`}
            />
          ))}
        </div>
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Type size={18} className="text-accent-red" />
          Police d'affichage
        </h3>
        <SelectField
          label="Police pour les titres"
          value={displayFont}
          onChange={(v) => setDisplayFont(v as DisplayFont)}
          options={[
            { value: 'playfair', label: 'Playfair Display' },
            { value: 'georgia', label: 'Georgia' },
            { value: 'inter', label: 'Inter' },
          ]}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Layout size={18} className="text-accent-red" />
          Mise en page du profil
        </h3>
        <SelectField
          label="Disposition du profil"
          value={profileLayout}
          onChange={(v) => setProfileLayout(v as ProfileLayout)}
          options={[
            { value: 'classic', label: 'Classique' },
            { value: 'grid', label: 'Grille' },
            { value: 'magazine', label: 'Magazine' },
          ]}
        />
      </section>

      <section className="bg-secondary-dark rounded-lg border border-[rgba(255,255,255,0.08)] p-6">
        <h3 className="font-display font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Eye size={18} className="text-accent-red" />
          Mode accessibilité
        </h3>
        <ToggleField
          label="Mode accessibilité"
          description="Contraste élevé et réduction des animations"
          enabled={accessibilityMode}
          onChange={setAccessibilityMode}
        />
      </section>
    </div>
  )
}
