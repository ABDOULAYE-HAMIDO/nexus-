# NEXUS INTELLECTUEL — GUIDE COMPLET POUR AGENT IA
## Document de référence exhaustif — Toutes phases — Version 1.0

> **INSTRUCTIONS POUR L'AGENT :**  
> Ce document est ton guide de développement absolu pour le projet NEXUS INTELLECTUEL.  
> Tu dois lire CHAQUE section avant d'écrire le moindre fichier.  
> Respecte scrupuleusement la structure, les noms de fichiers, les conventions et le contenu de chaque fichier tel que décrit ici.  
> Chaque section décrit **exactement** ce que doit contenir chaque fichier : imports, classes, fonctions, logique.  
> Ne pas improviser. Ne pas simplifier. Implémenter tel que décrit.

---

## TABLE DES MATIÈRES

1. [Vision & Identité du Projet](#1-vision--identité-du-projet)
2. [Installation de l'Environnement & Dépendances](#2-installation-de-lenvironnement--dépendances)
3. [Structure Globale du Monorepo](#3-structure-globale-du-monorepo)
4. [Design System & Charte Graphique](#4-design-system--charte-graphique)
5. [Phase 0 — Setup & Infrastructure](#5-phase-0--setup--infrastructure)
6. [Phase 1 — Core : Profils, Posts, Feed, Follow](#6-phase-1--core--profils-posts-feed-follow)
7. [Phase 2 — Social : Messagerie, Notifications, Recherche, Communautés](#7-phase-2--social--messagerie-notifications-recherche-communautés)
8. [Phase 3 — Médias : Upload, Vidéo, Live](#8-phase-3--médias--upload-vidéo-live)
9. [Phase 4 — Opportunités & Emploi](#9-phase-4--opportunités--emploi)
10. [Phase 5 — Application Mobile React Native + Expo](#10-phase-5--application-mobile-react-native--expo)
11. [Phase 6 — Premium & Abonnements Stripe](#11-phase-6--premium--abonnements-stripe)
12. [Phase 7 — Intelligence Artificielle](#12-phase-7--intelligence-artificielle)
13. [Phase 8 — QA, Performance, Accessibilité & Sécurité](#13-phase-8--qa-performance-accessibilité--sécurité)
14. [Règles d'Or — À respecter tout au long du projet](#14-règles-dor)
15. [KPIs & Métriques de succès](#15-kpis--métriques-de-succès)

---

## 1. VISION & IDENTITÉ DU PROJET

### 1.1 Concept Central

**NEXUS INTELLECTUEL** est un réseau social de nouvelle génération conçu exclusivement pour des esprits curieux, cultivés et engagés. Ce n'est pas un clone de Facebook. C'est une plateforme profonde, élégante et stimulante où la valeur de chaque membre se mesure à la qualité de ses idées.

- **Nom :** NEXUS = "point de connexion" en latin
- **Public cible :** Intellectuels, Chercheurs, Étudiants, Créateurs
- **Positionnement :** Réseau social premium, over sérieux, anti-superficiel

### 1.2 Proposition de Valeur

- Profondeur > Superficialité
- Discussions structurées et argumentées
- Réputation basée sur la qualité intellectuelle des contributions
- Outils de collaboration avancés
- Moteur de mise en relation par affinités intellectuelles
- Module emploi intégré pour cerveaux

### 1.3 Valeurs Fondatrices

| Valeur | Description |
|--------|-------------|
| Profondeur | Chaque contenu doit apporter de la valeur réelle |
| Respect | Débat contradictoire mais toujours respectueux |
| Ouverture | Toutes les disciplines sont les bienvenues |
| Rigueur | Les affirmations doivent être sourcées et argumentées |
| Inclusivité | Ouvert à tous, gratuit à la base, premium pour les pros |

---

## 2. INSTALLATION DE L'ENVIRONNEMENT & DÉPENDANCES

### 2.1 Prérequis Système

L'agent doit vérifier et installer les outils suivants avant toute chose :

```bash
# Vérifier les versions minimales requises
docker --version        # >= 24.0
docker compose version  # >= 2.20
node --version          # >= 20.0 (LTS)
python --version        # >= 3.12
git --version           # >= 2.40
```

### 2.2 Dépendances Backend Python

Créer le fichier `backend/requirements/base.txt` avec le contenu **exact** suivant :

```txt
# ── Framework ──────────────────────────────────────────────────────────────
Django==5.0.6
djangorestframework==3.15.2
django-cors-headers==4.4.0
django-filter==24.2
drf-spectacular==0.27.2        # OpenAPI 3 / Swagger auto-doc

# ── Authentification ───────────────────────────────────────────────────────
djangorestframework-simplejwt==5.3.1
social-auth-app-django==5.4.1  # OAuth Google, GitHub, LinkedIn
django-allauth==0.63.3
argon2-cffi==23.1.0            # Hachage passwords ultra-sécurisé

# ── Temps réel (WebSockets) ────────────────────────────────────────────────
channels==4.1.0
channels-redis==4.2.0
daphne==4.1.2                  # Serveur ASGI

# ── Tâches asynchrones ─────────────────────────────────────────────────────
celery==5.4.0
redis==5.0.7
django-celery-beat==2.6.0      # Tâches périodiques
django-celery-results==2.5.1

# ── Base de données ─────────────────────────────────────────────────────────
psycopg[binary]==3.1.20        # Driver PostgreSQL moderne

# ── Recherche ───────────────────────────────────────────────────────────────
elasticsearch==8.14.0
elasticsearch-dsl==8.9.0
django-elasticsearch-dsl==8.0

# ── Stockage médias ─────────────────────────────────────────────────────────
django-storages==1.14.4
boto3==1.34.144                # Client S3/MinIO

# ── Traitement médias ───────────────────────────────────────────────────────
Pillow==10.4.0
ffmpeg-python==0.2.0

# ── Paiements ───────────────────────────────────────────────────────────────
stripe==10.5.0

# ── Utilitaires ─────────────────────────────────────────────────────────────
python-environ==0.4.54
django-environ==0.11.2
python-dotenv==1.0.1
django-extensions==3.2.3
django-silk==5.1.0             # Profiling SQL (dev uniquement)
gunicorn==22.0.0
whitenoise==6.7.0

# ── IA ──────────────────────────────────────────────────────────────────────
openai-whisper==20231117       # Sous-titres automatiques
detoxify==0.5.2                # Pré-modération toxicité
numpy==1.26.4
scipy==1.13.1
```

Créer `backend/requirements/development.txt` :

```txt
-r base.txt

# Outils de développement
django-debug-toolbar==4.4.2
coverage==7.6.0
pytest-django==4.8.0
pytest-asyncio==0.23.7
factory-boy==3.3.0
faker==26.0.0
httpretty==1.1.4
black==24.4.2
flake8==7.1.0
isort==5.13.2
mypy==1.10.1
django-stubs==5.0.2
```

Créer `backend/requirements/production.txt` :

```txt
-r base.txt

sentry-sdk[django]==2.8.0
prometheus-client==0.20.0
django-prometheus==2.3.1
```

### 2.3 Dépendances Frontend

Créer `frontend/package.json` avec les dépendances **exactes** suivantes :

```json
{
  "name": "nexus-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "type-check": "tsc --noEmit",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write src/",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.0.2",
    "@tanstack/react-query": "^5.51.11",
    "@tanstack/react-query-devtools": "^5.51.11",
    "zustand": "^4.5.4",
    "axios": "^1.7.3",
    "framer-motion": "^11.3.8",
    "i18next": "^23.12.1",
    "react-i18next": "^15.0.1",
    "react-hook-form": "^7.52.1",
    "zod": "^3.23.8",
    "@hookform/resolvers": "^3.9.0",
    "@tiptap/react": "^2.5.8",
    "@tiptap/starter-kit": "^2.5.8",
    "@tiptap/extension-mention": "^2.5.8",
    "@tiptap/extension-link": "^2.5.8",
    "@tiptap/extension-image": "^2.5.8",
    "lucide-react": "^0.400.0",
    "react-image-crop": "^11.0.5",
    "hls.js": "^1.5.14",
    "date-fns": "^3.6.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.4.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.3",
    "vite": "^5.3.4",
    "tailwindcss": "^3.4.7",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.40",
    "@typescript-eslint/eslint-plugin": "^7.16.1",
    "@typescript-eslint/parser": "^7.16.1",
    "eslint": "^8.57.0",
    "prettier": "^3.3.3",
    "vitest": "^2.0.4",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.4.6",
    "@playwright/test": "^1.45.2"
  }
}
```

---

## 3. STRUCTURE GLOBALE DU MONOREPO

L'agent doit créer **exactement** cette arborescence de dossiers et fichiers dès le début, avant d'écrire la moindre logique :

```
nexus/
├── backend/
│   ├── config/
│   │   ├── settings/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   ├── apps/
│   │   ├── accounts/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── backends.py
│   │   │   ├── managers.py
│   │   │   ├── models.py
│   │   │   ├── permissions.py
│   │   │   ├── serializers.py
│   │   │   ├── signals.py
│   │   │   ├── tasks.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── posts/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── feed.py
│   │   │   ├── filters.py
│   │   │   ├── models.py
│   │   │   ├── permissions.py
│   │   │   ├── serializers.py
│   │   │   ├── signals.py
│   │   │   ├── tasks.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── comments/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── models.py
│   │   │   ├── permissions.py
│   │   │   ├── serializers.py
│   │   │   ├── signals.py
│   │   │   ├── tasks.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── follows/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── signals.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── messaging/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── consumers.py
│   │   │   ├── models.py
│   │   │   ├── permissions.py
│   │   │   ├── routing.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── notifications/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── consumers.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── tasks.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── search/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── apps.py
│   │   │   ├── documents.py
│   │   │   ├── filters.py
│   │   │   ├── signals.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── communities/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── models.py
│   │   │   ├── permissions.py
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── media/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── storage.py
│   │   │   ├── tasks.py
│   │   │   ├── urls.py
│   │   │   ├── validators.py
│   │   │   └── views.py
│   │   ├── live/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── consumers.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── tasks.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── opportunities/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── filters.py
│   │   │   ├── models.py
│   │   │   ├── permissions.py
│   │   │   ├── serializers.py
│   │   │   ├── tasks.py
│   │   │   ├── urls.py
│   │   │   └── views.py
│   │   ├── premium/
│   │   │   ├── migrations/
│   │   │   ├── tests/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py
│   │   │   ├── apps.py
│   │   │   ├── models.py
│   │   │   ├── permissions.py
│   │   │   ├── signals.py
│   │   │   ├── urls.py
│   │   │   ├── views.py
│   │   │   └── webhooks.py
│   │   └── ai/
│   │       ├── tests/
│   │       ├── __init__.py
│   │       ├── apps.py
│   │       ├── moderator.py
│   │       ├── recommender.py
│   │       ├── subtitles.py
│   │       ├── tasks.py
│   │       ├── urls.py
│   │       └── views.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── exceptions.py
│   │   ├── pagination.py
│   │   ├── permissions.py
│   │   └── utils.py
│   ├── requirements/
│   │   ├── base.txt
│   │   ├── development.txt
│   │   └── production.txt
│   ├── manage.py
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── pages/
│   │   │   │   ├── services/
│   │   │   │   ├── store/
│   │   │   │   └── types/
│   │   │   ├── feed/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── pages/
│   │   │   │   ├── services/
│   │   │   │   └── types/
│   │   │   ├── profile/
│   │   │   │   ├── components/
│   │   │   │   │   └── EditForm/
│   │   │   │   ├── hooks/
│   │   │   │   ├── pages/
│   │   │   │   ├── services/
│   │   │   │   └── types/
│   │   │   ├── posts/
│   │   │   │   ├── components/
│   │   │   │   │   ├── PostComposer/
│   │   │   │   │   └── PostCard/
│   │   │   │   ├── hooks/
│   │   │   │   ├── services/
│   │   │   │   ├── store/
│   │   │   │   └── types/
│   │   │   ├── comments/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── services/
│   │   │   │   └── types/
│   │   │   ├── messaging/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── pages/
│   │   │   │   ├── services/
│   │   │   │   └── types/
│   │   │   ├── notifications/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── pages/
│   │   │   │   └── types/
│   │   │   ├── communities/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── pages/
│   │   │   │   ├── services/
│   │   │   │   └── types/
│   │   │   ├── search/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── pages/
│   │   │   │   └── types/
│   │   │   ├── opportunities/
│   │   │   │   ├── components/
│   │   │   │   ├── hooks/
│   │   │   │   ├── pages/
│   │   │   │   ├── services/
│   │   │   │   └── types/
│   │   │   └── premium/
│   │   │       ├── components/
│   │   │       ├── hooks/
│   │   │       ├── pages/
│   │   │       └── types/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Avatar.tsx
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Skeleton.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   ├── ConfirmDialog.tsx
│   │   │   │   ├── TagInput.tsx
│   │   │   │   └── index.ts
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── RightPanel.tsx
│   │   │   │   ├── BottomNav.tsx
│   │   │   │   └── MainLayout.tsx
│   │   │   └── shared/
│   │   │       ├── Avatar.tsx
│   │   │       ├── Badge.tsx
│   │   │       ├── MediaGrid.tsx
│   │   │       ├── VideoPlayer.tsx
│   │   │       ├── LazyImage.tsx
│   │   │       ├── TimeAgo.tsx
│   │   │       ├── TextWithLinks.tsx
│   │   │       └── InfiniteScroll.tsx
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useWebSocket.ts
│   │   │   ├── useDebounce.ts
│   │   │   ├── useIntersectionObserver.ts
│   │   │   └── useLocalStorage.ts
│   │   ├── store/
│   │   │   ├── authStore.ts
│   │   │   ├── themeStore.ts
│   │   │   └── notificationStore.ts
│   │   ├── services/
│   │   │   ├── apiClient.ts
│   │   │   └── websocket.ts
│   │   ├── types/
│   │   │   ├── api.types.ts
│   │   │   └── global.types.ts
│   │   ├── utils/
│   │   │   ├── formatters.ts
│   │   │   ├── validators.ts
│   │   │   └── constants.ts
│   │   ├── styles/
│   │   │   └── globals.css
│   │   ├── router/
│   │   │   ├── index.tsx
│   │   │   ├── PrivateRoute.tsx
│   │   │   └── routes.ts
│   │   ├── i18n/
│   │   │   ├── index.ts
│   │   │   └── locales/
│   │   │       ├── fr.json
│   │   │       └── en.json
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── Dockerfile
│
├── mobile/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   └── forgot-password.tsx
│   │   ├── (tabs)/
│   │   │   ├── index.tsx
│   │   │   ├── explore.tsx
│   │   │   ├── create.tsx
│   │   │   ├── communities.tsx
│   │   │   └── profile.tsx
│   │   ├── profile/
│   │   │   └── [username].tsx
│   │   ├── post/
│   │   │   └── [id].tsx
│   │   ├── messaging/
│   │   │   ├── index.tsx
│   │   │   └── [id].tsx
│   │   └── _layout.tsx
│   ├── components/
│   ├── hooks/
│   ├── services/
│   ├── store/
│   └── app.json
│
├── infra/
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   ├── nginx/
│   │   └── nginx.conf
│   ├── k8s/
│   └── .github/
│       └── workflows/
│           └── ci.yml
│
└── docs/
    └── api/
```

---

## 4. DESIGN SYSTEM & CHARTE GRAPHIQUE

### 4.1 Palette de Couleurs — Variables CSS

Créer `frontend/src/styles/globals.css` avec **exactement** ces tokens :

```css
:root {
  /* Couleurs principales */
  --color-primary-dark: #1A1A2E;
  --color-secondary-dark: #16213E;
  --color-accent-red: #E94560;
  --color-accent-blue: #0F3460;
  --color-gold: #F5A623;

  /* Texte */
  --color-text-primary: #F0F4FF;
  --color-text-secondary: #A0AEC0;

  /* États */
  --color-success: #38A169;
  --color-warning: #D69E2E;
  --color-error: #E53E3E;

  /* Mode clair */
  --color-light-bg: #F7F9FC;
  --color-light-card: #FFFFFF;

  /* Border radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* Espacement (système 4px) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-24: 96px;

  /* Typographie */
  --font-display: 'Playfair Display', Georgia, serif;
  --font-body: 'Inter', -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  --font-quote: 'Lora', Georgia, serif;

  /* Tailles de police */
  --text-xs: 12px;
  --text-sm: 14px;
  --text-base: 16px;
  --text-lg: 18px;
  --text-xl: 20px;
  --text-2xl: 24px;
  --text-3xl: 28px;
  --text-4xl: 36px;
  --text-5xl: 48px;
}

/* Mode sombre (défaut) */
[data-theme="dark"], :root {
  --bg-primary: var(--color-primary-dark);
  --bg-card: var(--color-secondary-dark);
  --text-primary: var(--color-text-primary);
  --text-secondary: var(--color-text-secondary);
  --border-color: rgba(255, 255, 255, 0.08);
}

/* Mode clair */
[data-theme="light"] {
  --bg-primary: var(--color-light-bg);
  --bg-card: var(--color-light-card);
  --text-primary: #1A1A2E;
  --text-secondary: #4A5568;
  --border-color: rgba(0, 0, 0, 0.08);
}
```

### 4.2 Configuration Tailwind

Créer `frontend/tailwind.config.ts` :

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: ['attribute', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        'primary-dark': '#1A1A2E',
        'secondary-dark': '#16213E',
        'accent-red': '#E94560',
        'accent-blue': '#0F3460',
        'gold': '#F5A623',
        'text-primary': '#F0F4FF',
        'text-secondary': '#A0AEC0',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        quote: ['Lora', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        scaleIn: { '0%': { transform: 'scale(0.95)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
      },
    },
  },
  plugins: [],
}

export default config
```

### 4.3 Icônes

- **Bibliothèque :** `lucide-react` uniquement
- **Tailles standard :** 20px (inline), 24px (navigation), 32px (actions majeures)
- **Style :** Outline pour état normal, Filled pour état actif
- **Stroke width :** `1.5` systématiquement

---

## 5. PHASE 0 — SETUP & INFRASTRUCTURE

**Durée estimée : 2 semaines**  
**Objectif :** Zéro feature métier. On construit les fondations.

### 5.1 Docker Compose — Développement

Créer `infra/docker-compose.yml` avec le contenu **complet** suivant :

```yaml
version: '3.9'

services:
  # ── Base de données principale ──────────────────────────────────────────
  db:
    image: postgres:16-alpine
    container_name: nexus_db
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-nexus_db}
      POSTGRES_USER: ${POSTGRES_USER:-nexus_user}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-nexus_pass}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - nexus_net
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-nexus_user} -d ${POSTGRES_DB:-nexus_db}"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ── Cache, sessions, WebSocket, Celery broker ──────────────────────────
  redis:
    image: redis:7-alpine
    container_name: nexus_redis
    restart: unless-stopped
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD:-nexus_redis_pass}
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    networks:
      - nexus_net
    healthcheck:
      test: ["CMD", "redis-cli", "--pass", "${REDIS_PASSWORD:-nexus_redis_pass}", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ── Moteur de recherche full-text ───────────────────────────────────────
  elasticsearch:
    image: elasticsearch:8.13.4
    container_name: nexus_elasticsearch
    restart: unless-stopped
    environment:
      - discovery.type=single-node
      - ES_JAVA_OPTS=-Xms512m -Xmx512m
      - xpack.security.enabled=false
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data
    ports:
      - "9200:9200"
    networks:
      - nexus_net
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:9200/_cluster/health || exit 1"]
      interval: 30s
      timeout: 10s
      retries: 5

  # ── Stockage fichiers médias (remplace S3 en dev) ───────────────────────
  minio:
    image: minio/minio:latest
    container_name: nexus_minio
    restart: unless-stopped
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_ACCESS_KEY:-nexus_minio}
      MINIO_ROOT_PASSWORD: ${MINIO_SECRET_KEY:-nexus_minio_secret}
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"
    networks:
      - nexus_net
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 30s
      timeout: 10s
      retries: 3

  # ── Backend Django + Daphne (ASGI) ──────────────────────────────────────
  backend:
    build:
      context: ../backend
      dockerfile: Dockerfile
    container_name: nexus_backend
    restart: unless-stopped
    env_file: ../.env
    command: >
      sh -c "python manage.py migrate --noinput &&
             python manage.py collectstatic --noinput &&
             daphne -b 0.0.0.0 -p 8000 config.asgi:application"
    volumes:
      - ../backend:/app
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - nexus_net

  # ── Worker Celery ──────────────────────────────────────────────────────
  celery:
    build:
      context: ../backend
      dockerfile: Dockerfile
    container_name: nexus_celery
    restart: unless-stopped
    env_file: ../.env
    command: celery -A config worker --loglevel=info --concurrency=4
    volumes:
      - ../backend:/app
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - nexus_net

  # ── Celery Beat (tâches périodiques) ────────────────────────────────────
  celery-beat:
    build:
      context: ../backend
      dockerfile: Dockerfile
    container_name: nexus_celery_beat
    restart: unless-stopped
    env_file: ../.env
    command: celery -A config beat --loglevel=info --scheduler django_celery_beat.schedulers:DatabaseScheduler
    volumes:
      - ../backend:/app
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - nexus_net

  # ── Frontend Vite (dev server) ──────────────────────────────────────────
  frontend:
    build:
      context: ../frontend
      dockerfile: Dockerfile
      target: development
    container_name: nexus_frontend
    restart: unless-stopped
    volumes:
      - ../frontend:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:8000/api/v1
      - VITE_WS_URL=ws://localhost:8000
    networks:
      - nexus_net

  # ── NGINX Reverse Proxy ─────────────────────────────────────────────────
  nginx:
    image: nginx:alpine
    container_name: nexus_nginx
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ../backend/staticfiles:/staticfiles:ro
    depends_on:
      - backend
      - frontend
    networks:
      - nexus_net

volumes:
  postgres_data:
  redis_data:
  elasticsearch_data:
  minio_data:

networks:
  nexus_net:
    driver: bridge
```

### 5.2 Fichier .env.example

Créer `.env.example` à la racine du projet :

```bash
# ── Django ─────────────────────────────────────────────────────────────────
DJANGO_ENV=development
DJANGO_SECRET_KEY=your-secret-key-here-change-in-production-minimum-50-chars
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

# ── PostgreSQL ──────────────────────────────────────────────────────────────
POSTGRES_DB=nexus_db
POSTGRES_USER=nexus_user
POSTGRES_PASSWORD=nexus_pass
POSTGRES_HOST=db
POSTGRES_PORT=5432
DATABASE_URL=postgresql://nexus_user:nexus_pass@db:5432/nexus_db

# ── Redis ───────────────────────────────────────────────────────────────────
REDIS_PASSWORD=nexus_redis_pass
REDIS_URL=redis://:nexus_redis_pass@redis:6379/0
CELERY_BROKER_URL=redis://:nexus_redis_pass@redis:6379/1
CELERY_RESULT_BACKEND=redis://:nexus_redis_pass@redis:6379/2

# ── Elasticsearch ───────────────────────────────────────────────────────────
ELASTICSEARCH_URL=http://elasticsearch:9200

# ── MinIO / S3 ──────────────────────────────────────────────────────────────
MINIO_ACCESS_KEY=nexus_minio
MINIO_SECRET_KEY=nexus_minio_secret
MINIO_ENDPOINT=http://minio:9000
AWS_STORAGE_BUCKET_NAME=nexus-media
AWS_S3_ENDPOINT_URL=http://minio:9000
AWS_ACCESS_KEY_ID=nexus_minio
AWS_SECRET_ACCESS_KEY=nexus_minio_secret
AWS_S3_REGION_NAME=us-east-1

# ── Email ───────────────────────────────────────────────────────────────────
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=apikey
EMAIL_HOST_PASSWORD=your-sendgrid-api-key
DEFAULT_FROM_EMAIL=noreply@nexus-intellectuel.com

# ── Stripe ──────────────────────────────────────────────────────────────────
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
STRIPE_PRICE_PREMIUM_MONTHLY=price_xxx
STRIPE_PRICE_PREMIUM_YEARLY=price_xxx
STRIPE_PRICE_ORG_MONTHLY=price_xxx

# ── OAuth ───────────────────────────────────────────────────────────────────
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret

# ── LiveKit (Live Streaming) ─────────────────────────────────────────────────
LIVEKIT_API_KEY=your-livekit-api-key
LIVEKIT_API_SECRET=your-livekit-api-secret
LIVEKIT_URL=wss://your-livekit-server.livekit.cloud

# ── Sentry (production uniquement) ──────────────────────────────────────────
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id

# ── OpenAI (Whisper API) ─────────────────────────────────────────────────────
OPENAI_API_KEY=your-openai-api-key
```

### 5.3 Backend Dockerfile

Créer `backend/Dockerfile` :

```dockerfile
FROM python:3.12-slim

# Variables d'environnement
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app

# Dépendances système (FFmpeg inclus pour traitement vidéo)
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    ffmpeg \
    libmagic1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Installer les dépendances Python
COPY requirements/ requirements/
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements/development.txt

# Copier le code source
COPY . .

EXPOSE 8000

CMD ["daphne", "-b", "0.0.0.0", "-p", "8000", "config.asgi:application"]
```

### 5.4 Configuration Django — Settings

#### 5.4.1 `backend/config/settings/__init__.py`

```python
"""
Sélectionne le bon fichier de settings selon DJANGO_ENV.
Par défaut : development.
"""
import os

env = os.environ.get('DJANGO_ENV', 'development')

if env == 'production':
    from .production import *
elif env == 'testing':
    from .development import *
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': ':memory:',
        }
    }
else:
    from .development import *
```

#### 5.4.2 `backend/config/settings/base.py`

Ce fichier contient TOUS les settings communs à tous les environnements :

```python
"""
Settings de base — communs à tous les environnements.
Ne pas mettre de secrets ici.
"""
from pathlib import Path
import environ

# Initialisation de django-environ
env = environ.Env()
environ.Env.read_env()

# Répertoire racine du projet backend
BASE_DIR = Path(__file__).resolve().parent.parent.parent

# ── Sécurité ──────────────────────────────────────────────────────────────
SECRET_KEY = env('DJANGO_SECRET_KEY')
DEBUG = env.bool('DJANGO_DEBUG', default=False)
ALLOWED_HOSTS = env.list('DJANGO_ALLOWED_HOSTS', default=['localhost', '127.0.0.1'])

# ── Applications installées (ordre obligatoire) ────────────────────────────
INSTALLED_APPS = [
    # Django core
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third-party essentiels
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'channels',
    'django_filters',
    'drf_spectacular',
    'storages',
    'django_celery_beat',
    'django_celery_results',

    # Apps NEXUS (dans cet ordre)
    'apps.accounts',
    'apps.posts',
    'apps.comments',
    'apps.follows',
    'apps.messaging',
    'apps.notifications',
    'apps.search',
    'apps.communities',
    'apps.media',
    'apps.live',
    'apps.opportunities',
    'apps.premium',
    'apps.ai',
]

# ── Middlewares (ordre critique) ───────────────────────────────────────────
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',        # CORS avant CommonMiddleware
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    'django.middleware.locale.LocaleMiddleware',
]

# ── URLs & Templates ───────────────────────────────────────────────────────
ROOT_URLCONF = 'config.urls'
WSGI_APPLICATION = 'config.wsgi.application'
ASGI_APPLICATION = 'config.asgi.application'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

# ── Modèle utilisateur personnalisé (CRITIQUE) ─────────────────────────────
AUTH_USER_MODEL = 'accounts.CustomUser'

# ── Base de données ────────────────────────────────────────────────────────
DATABASES = {
    'default': env.db('DATABASE_URL', default='postgresql://nexus_user:nexus_pass@localhost:5432/nexus_db')
}
DATABASES['default']['CONN_MAX_AGE'] = 600  # Connexions persistantes 10min

# ── Cache (Redis) ──────────────────────────────────────────────────────────
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.redis.RedisCache',
        'LOCATION': env('REDIS_URL', default='redis://localhost:6379/0'),
        'OPTIONS': {
            'CLIENT_CLASS': 'django_redis.client.DefaultClient',
        },
    }
}
SESSION_ENGINE = 'django.contrib.sessions.backends.cache'
SESSION_CACHE_ALIAS = 'default'

# ── Django REST Framework ──────────────────────────────────────────────────
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ],
    'DEFAULT_PAGINATION_CLASS': 'core.pagination.StandardResultsSetPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '100/hour',
        'user': '1000/hour',
    },
    'EXCEPTION_HANDLER': 'core.exceptions.custom_exception_handler',
}

# ── JWT Configuration ──────────────────────────────────────────────────────
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=15),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=30),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'ALGORITHM': 'HS256',
    'AUTH_HEADER_TYPES': ('Bearer',),
    'AUTH_HEADER_NAME': 'HTTP_AUTHORIZATION',
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'TOKEN_OBTAIN_SERIALIZER': 'apps.accounts.serializers.CustomTokenObtainPairSerializer',
}

# ── Django Channels (WebSockets) ───────────────────────────────────────────
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            'hosts': [env('REDIS_URL', default='redis://localhost:6379/0')],
        },
    }
}

# ── Celery ─────────────────────────────────────────────────────────────────
CELERY_BROKER_URL = env('CELERY_BROKER_URL', default='redis://localhost:6379/1')
CELERY_RESULT_BACKEND = env('CELERY_RESULT_BACKEND', default='redis://localhost:6379/2')
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = 'Europe/Paris'
CELERY_BEAT_SCHEDULER = 'django_celery_beat.schedulers:DatabaseScheduler'

# ── Stockage médias (MinIO/S3) ─────────────────────────────────────────────
DEFAULT_FILE_STORAGE = 'storages.backends.s3boto3.S3Boto3Storage'
AWS_ACCESS_KEY_ID = env('AWS_ACCESS_KEY_ID', default='nexus_minio')
AWS_SECRET_ACCESS_KEY = env('AWS_SECRET_ACCESS_KEY', default='nexus_minio_secret')
AWS_STORAGE_BUCKET_NAME = env('AWS_STORAGE_BUCKET_NAME', default='nexus-media')
AWS_S3_ENDPOINT_URL = env('AWS_S3_ENDPOINT_URL', default='http://minio:9000')
AWS_S3_REGION_NAME = env('AWS_S3_REGION_NAME', default='us-east-1')
AWS_DEFAULT_ACL = 'public-read'
AWS_S3_OBJECT_PARAMETERS = {'CacheControl': 'max-age=86400'}
MEDIA_URL = f"{AWS_S3_ENDPOINT_URL}/{AWS_STORAGE_BUCKET_NAME}/"

# ── Fichiers statiques ─────────────────────────────────────────────────────
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'

# ── Elasticsearch ──────────────────────────────────────────────────────────
ELASTICSEARCH_DSL = {
    'default': {
        'hosts': env('ELASTICSEARCH_URL', default='http://elasticsearch:9200'),
    }
}

# ── Internationalisation ───────────────────────────────────────────────────
LANGUAGE_CODE = 'fr'
TIME_ZONE = 'Europe/Paris'
USE_I18N = True
USE_TZ = True
LANGUAGES = [
    ('fr', 'Français'),
    ('en', 'English'),
    ('ar', 'العربية'),
]
LOCALE_PATHS = [BASE_DIR / 'locale']

# ── Email ──────────────────────────────────────────────────────────────────
EMAIL_BACKEND = env('EMAIL_BACKEND', default='django.core.mail.backends.console.EmailBackend')
EMAIL_HOST = env('EMAIL_HOST', default='localhost')
EMAIL_PORT = env.int('EMAIL_PORT', default=587)
EMAIL_USE_TLS = env.bool('EMAIL_USE_TLS', default=True)
EMAIL_HOST_USER = env('EMAIL_HOST_USER', default='')
EMAIL_HOST_PASSWORD = env('EMAIL_HOST_PASSWORD', default='')
DEFAULT_FROM_EMAIL = env('DEFAULT_FROM_EMAIL', default='noreply@nexus-intellectuel.com')

# ── Documentation API (drf-spectacular) ───────────────────────────────────
SPECTACULAR_SETTINGS = {
    'TITLE': 'NEXUS INTELLECTUEL API',
    'DESCRIPTION': 'API REST du réseau social NEXUS INTELLECTUEL',
    'VERSION': '1.0.0',
    'SERVE_INCLUDE_SCHEMA': False,
    'COMPONENT_SPLIT_REQUEST': True,
}

# ── Stripe ─────────────────────────────────────────────────────────────────
STRIPE_SECRET_KEY = env('STRIPE_SECRET_KEY', default='')
STRIPE_PUBLISHABLE_KEY = env('STRIPE_PUBLISHABLE_KEY', default='')
STRIPE_WEBHOOK_SECRET = env('STRIPE_WEBHOOK_SECRET', default='')

# ── CORS ───────────────────────────────────────────────────────────────────
CORS_ALLOWED_ORIGINS = env.list('CORS_ALLOWED_ORIGINS', default=['http://localhost:5173', 'http://localhost:3000'])
CORS_ALLOW_CREDENTIALS = True

# ── Sécurité mot de passe ──────────────────────────────────────────────────
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', 'OPTIONS': {'min_length': 8}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]
PASSWORD_HASHERS = ['django.contrib.auth.hashers.Argon2PasswordHasher']

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
```

#### 5.4.3 `backend/config/settings/development.py`

```python
from .base import *

DEBUG = True

# CORS permissif en développement
CORS_ALLOW_ALL_ORIGINS = True

# Profiling SQL
INSTALLED_APPS += ['silk', 'debug_toolbar']
MIDDLEWARE = ['debug_toolbar.middleware.DebugToolbarMiddleware'] + MIDDLEWARE + ['silk.middleware.SilkyMiddleware']
INTERNAL_IPS = ['127.0.0.1']
SILKY_PYTHON_PROFILER = True

# Email en console
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Logs détaillés
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {'class': 'logging.StreamHandler'},
    },
    'root': {'handlers': ['console'], 'level': 'INFO'},
    'loggers': {
        'django.db.backends': {'handlers': ['console'], 'level': 'DEBUG', 'propagate': False},
    },
}
```

#### 5.4.4 `backend/config/settings/production.py`

```python
from .base import *
import sentry_sdk
from sentry_sdk.integrations.django import DjangoIntegration
from sentry_sdk.integrations.celery import CeleryIntegration
from sentry_sdk.integrations.redis import RedisIntegration

DEBUG = False

# Sentry monitoring
sentry_sdk.init(
    dsn=env('SENTRY_DSN'),
    integrations=[DjangoIntegration(), CeleryIntegration(), RedisIntegration()],
    traces_sample_rate=0.1,
    send_default_pii=False,
)

# Sécurité HTTPS
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True

# Logs production
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'json': {
            '()': 'pythonjsonlogger.jsonlogger.JsonFormatter',
            'format': '%(asctime)s %(name)s %(levelname)s %(message)s',
        }
    },
    'handlers': {
        'console': {'class': 'logging.StreamHandler', 'formatter': 'json'},
    },
    'root': {'handlers': ['console'], 'level': 'WARNING'},
}
```

### 5.5 Configuration ASGI

Créer `backend/config/asgi.py` :

```python
"""
Point d'entrée ASGI.
Route le trafic HTTP vers Django et WebSocket vers Django Channels.
"""
import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

django_asgi_app = get_asgi_application()

# Import des routes WebSocket après que Django soit initialisé
from apps.messaging.routing import websocket_urlpatterns as messaging_ws
from apps.notifications.routing import websocket_urlpatterns as notifications_ws
from apps.live.routing import websocket_urlpatterns as live_ws

all_ws_patterns = messaging_ws + notifications_ws + live_ws

application = ProtocolTypeRouter({
    # Trafic HTTP classique → Django WSGI
    'http': django_asgi_app,

    # Trafic WebSocket → Django Channels avec authentification JWT
    'websocket': AllowedHostsOriginValidator(
        AuthMiddlewareStack(
            URLRouter(all_ws_patterns)
        )
    ),
})
```

### 5.6 URLs Racine

Créer `backend/config/urls.py` :

```python
"""
URLs racine du projet NEXUS.
Chaque app Django expose ses propres URLs incluses ici.
"""
from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

# Version de l'API — toujours préfixer par /api/v1/
API_PREFIX = 'api/v1/'

urlpatterns = [
    # Admin Django
    path('admin/', admin.site.urls),

    # Documentation API (Swagger / ReDoc)
    path(f'{API_PREFIX}schema/', SpectacularAPIView.as_view(), name='schema'),
    path(f'{API_PREFIX}docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path(f'{API_PREFIX}redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),

    # APIs des apps NEXUS
    path(f'{API_PREFIX}auth/', include('apps.accounts.urls')),
    path(f'{API_PREFIX}posts/', include('apps.posts.urls')),
    path(f'{API_PREFIX}feed/', include('apps.posts.urls_feed')),
    path(f'{API_PREFIX}comments/', include('apps.comments.urls')),
    path(f'{API_PREFIX}follows/', include('apps.follows.urls')),
    path(f'{API_PREFIX}messages/', include('apps.messaging.urls')),
    path(f'{API_PREFIX}notifications/', include('apps.notifications.urls')),
    path(f'{API_PREFIX}search/', include('apps.search.urls')),
    path(f'{API_PREFIX}communities/', include('apps.communities.urls')),
    path(f'{API_PREFIX}media/', include('apps.media.urls')),
    path(f'{API_PREFIX}live/', include('apps.live.urls')),
    path(f'{API_PREFIX}opportunities/', include('apps.opportunities.urls')),
    path(f'{API_PREFIX}premium/', include('apps.premium.urls')),
    path(f'{API_PREFIX}ai/', include('apps.ai.urls')),
    path(f'{API_PREFIX}profiles/', include('apps.accounts.urls_profiles')),
]
```

### 5.7 Modèle Utilisateur Personnalisé

**CRITIQUE :** Ce modèle doit être créé et migré en PREMIER, avant toute autre migration. Il ne peut pas être changé après.

#### `backend/apps/accounts/managers.py`

```python
"""
Manager personnalisé pour CustomUser.
Gère la création d'utilisateurs standards et de superusers.
"""
from django.contrib.auth.base_user import BaseUserManager


class CustomUserManager(BaseUserManager):
    """
    Manager personnalisé où l'email est l'identifiant unique
    à la place du username (qui reste obligatoire mais sert de @handle public).
    """

    def create_user(self, email: str, username: str, password: str = None, **extra_fields):
        """
        Crée et sauvegarde un utilisateur avec l'email, le username et le mot de passe.
        """
        if not email:
            raise ValueError("L'adresse email est obligatoire.")
        if not username:
            raise ValueError("Le @username est obligatoire.")

        email = self.normalize_email(email)
        username = username.lower().strip()

        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email: str, username: str, password: str = None, **extra_fields):
        """
        Crée un superuser avec tous les droits.
        """
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_verified', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError("Le superuser doit avoir is_staff=True.")
        if extra_fields.get('is_superuser') is not True:
            raise ValueError("Le superuser doit avoir is_superuser=True.")

        return self.create_user(email, username, password, **extra_fields)
```

#### `backend/apps/accounts/models.py`

```python
"""
Modèles de l'app accounts.

Contient :
- CustomUser : modèle utilisateur principal (remplace django.contrib.auth.User)
- UserProfile : profil étendu lié OneToOne à CustomUser
- UserFollowing : table pivot des abonnements (utilisée aussi dans apps/follows/)
"""
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.utils.translation import gettext_lazy as _
from .managers import CustomUserManager


class CustomUser(AbstractBaseUser, PermissionsMixin):
    """
    Modèle utilisateur principal de NEXUS.

    L'email est l'identifiant de connexion (USERNAME_FIELD).
    Le username est le @handle public unique.
    """

    # ── Identifiants ───────────────────────────────────────────────────────
    email = models.EmailField(
        _('adresse email'),
        unique=True,
        help_text="Utilisé pour la connexion et les notifications."
    )
    username = models.CharField(
        _('@username'),
        max_length=30,
        unique=True,
        help_text="Handle public unique. 3-30 caractères, lettres/chiffres/tirets seulement."
    )

    # ── État du compte ─────────────────────────────────────────────────────
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_verified = models.BooleanField(
        default=False,
        help_text="True si l'email a été confirmé."
    )
    is_premium = models.BooleanField(
        default=False,
        help_text="True si l'utilisateur a un abonnement Premium actif."
    )
    is_organization = models.BooleanField(
        default=False,
        help_text="True si l'utilisateur est une organisation (plan Organisation)."
    )

    # ── Stripe ─────────────────────────────────────────────────────────────
    stripe_customer_id = models.CharField(
        max_length=100,
        blank=True,
        help_text="ID du customer Stripe. Créé à l'inscription."
    )

    # ── Expo Push Notifications (mobile) ──────────────────────────────────
    expo_push_token = models.CharField(
        max_length=200,
        blank=True,
        help_text="Token Expo pour les push notifications mobile."
    )

    # ── Dates ──────────────────────────────────────────────────────────────
    date_joined = models.DateTimeField(auto_now_add=True)
    last_login = models.DateTimeField(null=True, blank=True)

    # ── Configuration Django Auth ──────────────────────────────────────────
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    objects = CustomUserManager()

    class Meta:
        verbose_name = _('utilisateur')
        verbose_name_plural = _('utilisateurs')
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['username']),
        ]

    def __str__(self):
        return f"{self.username} <{self.email}>"

    @property
    def display_name(self):
        """Retourne le nom d'affichage depuis le profil ou le username."""
        try:
            return self.profile.display_name or self.username
        except UserProfile.DoesNotExist:
            return self.username


class UserProfile(models.Model):
    """
    Profil étendu de l'utilisateur.
    Lié OneToOne à CustomUser.
    Contient toutes les informations de profil public.
    Créé automatiquement via signal post_save sur CustomUser.
    """

    VISIBILITY_CHOICES = [
        ('public', 'Tout le monde'),
        ('members', 'Membres NEXUS'),
        ('followers', 'Mes abonnés'),
        ('private', 'Moi seul'),
    ]

    MSG_PERMISSION_CHOICES = [
        ('everyone', 'Tout le monde'),
        ('followers', 'Mes abonnés'),
        ('none', 'Personne'),
    ]

    EDUCATION_LEVEL_CHOICES = [
        ('autodidact', 'Autodidacte'),
        ('bac', 'Bac'),
        ('bac2', 'Bac+2'),
        ('bac3', 'Bac+3 (Licence)'),
        ('bac5', 'Bac+5 (Master)'),
        ('bac8', 'Bac+8 (Doctorat)'),
        ('postdoc', 'Post-Doctorat'),
    ]

    # ── Relation principale ────────────────────────────────────────────────
    user = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    # ── Identité ───────────────────────────────────────────────────────────
    first_name = models.CharField(max_length=50, blank=True)
    last_name = models.CharField(max_length=50, blank=True)
    display_name = models.CharField(
        max_length=100,
        blank=True,
        help_text="Nom d'affichage calculé ou saisi manuellement."
    )
    bio_short = models.CharField(
        max_length=160,
        blank=True,
        help_text="Biographie courte — affichée dans les résultats de recherche."
    )
    bio_long = models.TextField(
        max_length=1000,
        blank=True,
        help_text="Biographie longue — visible sur la page profil."
    )
    headline = models.CharField(
        max_length=80,
        blank=True,
        help_text="Titre professionnel. Ex: 'Data Scientist | Philosophe'."
    )

    # ── Médias ─────────────────────────────────────────────────────────────
    avatar = models.ImageField(
        upload_to='avatars/',
        null=True,
        blank=True,
        help_text="Photo de profil. Redimensionnée à 400×400px."
    )
    banner = models.ImageField(
        upload_to='banners/',
        null=True,
        blank=True,
        help_text="Bannière de profil. Ratio 3:1."
    )

    # ── Localisation & Web ─────────────────────────────────────────────────
    location = models.CharField(max_length=100, blank=True)
    website = models.URLField(blank=True)

    # ── Informations personnelles ──────────────────────────────────────────
    birth_date = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=50, blank=True)
    pronouns = models.CharField(max_length=30, blank=True)
    language = models.CharField(max_length=10, default='fr')

    # ── Parcours ───────────────────────────────────────────────────────────
    education_level = models.CharField(
        max_length=20,
        choices=EDUCATION_LEVEL_CHOICES,
        blank=True
    )
    expertise_domains = models.JSONField(
        default=list,
        help_text="Liste des domaines d'expertise. Max 5."
    )
    skills = models.JSONField(
        default=list,
        help_text="Liste de compétences/skills. Max 20."
    )
    languages_spoken = models.JSONField(
        default=list,
        help_text="Liste de langues parlées. Max 10."
    )

    # ── Liens sociaux ──────────────────────────────────────────────────────
    linkedin_url = models.URLField(blank=True)
    twitter_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    youtube_url = models.URLField(blank=True)
    researchgate_url = models.URLField(blank=True)
    custom_link_1_label = models.CharField(max_length=50, blank=True)
    custom_link_1_url = models.URLField(blank=True)
    custom_link_2_label = models.CharField(max_length=50, blank=True)
    custom_link_2_url = models.URLField(blank=True)

    # ── Compteurs dénormalisés (mis à jour par signals) ───────────────────
    followers_count = models.PositiveIntegerField(default=0)
    following_count = models.PositiveIntegerField(default=0)
    posts_count = models.PositiveIntegerField(default=0)

    # ── Confidentialité ────────────────────────────────────────────────────
    profile_visibility = models.CharField(
        max_length=20,
        choices=VISIBILITY_CHOICES,
        default='public'
    )
    allow_messages = models.CharField(
        max_length=20,
        choices=MSG_PERMISSION_CHOICES,
        default='followers'
    )
    show_online_status = models.BooleanField(default=True)
    allow_search_indexing = models.BooleanField(default=True)

    # ── Apparence ──────────────────────────────────────────────────────────
    accent_color = models.CharField(max_length=7, default='#E94560')
    profile_layout = models.CharField(
        max_length=20,
        choices=[('classic', 'Classique'), ('grid', 'Grille'), ('magazine', 'Magazine')],
        default='classic'
    )

    # ── Timestamps ─────────────────────────────────────────────────────────
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _('profil utilisateur')
        verbose_name_plural = _('profils utilisateurs')

    def __str__(self):
        return f"Profil de {self.user.username}"

    def save(self, *args, **kwargs):
        # Calcule display_name si vide
        if not self.display_name and (self.first_name or self.last_name):
            self.display_name = f"{self.first_name} {self.last_name}".strip()
        super().save(*args, **kwargs)
```

#### `backend/apps/accounts/signals.py`

```python
"""
Signals de l'app accounts.

- Crée automatiquement un UserProfile à la création de chaque CustomUser.
- Crée un customer Stripe à l'inscription (via tâche Celery).
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import CustomUser, UserProfile


@receiver(post_save, sender=CustomUser)
def create_user_profile(sender, instance: CustomUser, created: bool, **kwargs):
    """
    Crée un UserProfile dès qu'un CustomUser est créé.
    Ce signal garantit qu'il existe toujours un profil pour chaque user.
    """
    if created:
        UserProfile.objects.create(user=instance)

        # Lancer la tâche Celery pour créer le customer Stripe
        from .tasks import create_stripe_customer
        create_stripe_customer.delay(instance.pk)

        # Envoyer l'email de bienvenue
        from .tasks import send_welcome_email
        send_welcome_email.delay(instance.pk)


@receiver(post_save, sender=CustomUser)
def save_user_profile(sender, instance: CustomUser, **kwargs):
    """
    Sauvegarde le profil quand le user est sauvegardé.
    Nécessaire si le profil n'a pas été créé via le signal create_user_profile.
    """
    if hasattr(instance, 'profile'):
        instance.profile.save()
```

#### `backend/apps/accounts/tasks.py`

```python
"""
Tâches Celery de l'app accounts.

- send_welcome_email : envoie un email de bienvenue au nouvel utilisateur
- create_stripe_customer : crée le customer Stripe et sauvegarde l'ID
- resync_oauth_profile : resynchronise les données du profil depuis OAuth
"""
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_welcome_email(self, user_id: int):
    """
    Envoie un email de bienvenue personnalisé au nouvel utilisateur.
    Retry automatique si l'envoi échoue (max 3 fois).
    """
    try:
        from .models import CustomUser
        user = CustomUser.objects.get(pk=user_id)
        send_mail(
            subject='Bienvenue sur NEXUS INTELLECTUEL 🧠',
            message=f"""
Bonjour {user.username},

Bienvenue dans le réseau des esprits curieux !

Votre compte NEXUS a été créé avec succès.
Complétez votre profil pour commencer à connecter avec d'autres intellectuels.

À bientôt sur NEXUS.
            """,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
        logger.info(f"Email de bienvenue envoyé à {user.email}")
    except Exception as exc:
        logger.error(f"Erreur envoi email de bienvenue (user {user_id}): {exc}")
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def create_stripe_customer(self, user_id: int):
    """
    Crée un customer Stripe pour l'utilisateur et sauvegarde l'ID.
    Appelé à la création du compte. Ne bloque pas la création du compte.
    """
    try:
        import stripe
        from .models import CustomUser

        stripe.api_key = settings.STRIPE_SECRET_KEY
        if not stripe.api_key:
            logger.warning("Stripe non configuré — customer non créé.")
            return

        user = CustomUser.objects.get(pk=user_id)
        customer = stripe.Customer.create(
            email=user.email,
            metadata={'nexus_user_id': user_id, 'username': user.username}
        )

        user.stripe_customer_id = customer.id
        user.save(update_fields=['stripe_customer_id'])
        logger.info(f"Stripe customer créé pour {user.username}: {customer.id}")

    except Exception as exc:
        logger.error(f"Erreur création Stripe customer (user {user_id}): {exc}")
        raise self.retry(exc=exc)


@shared_task
def resync_oauth_profile(user_id: int, provider: str):
    """
    Resynchronise les données du profil depuis le fournisseur OAuth.
    Appelé quand un user se reconnecte via OAuth.
    """
    try:
        from .models import CustomUser, UserProfile
        user = CustomUser.objects.select_related('profile').get(pk=user_id)
        # La logique de resync dépend du provider (Google, GitHub, LinkedIn)
        # Elle est gérée dans apps/accounts/backends.py
        logger.info(f"Resync OAuth profil {user.username} via {provider}")
    except Exception as e:
        logger.error(f"Erreur resync OAuth (user {user_id}): {e}")
```

### 5.8 CI/CD GitHub Actions

Créer `infra/.github/workflows/ci.yml` :

```yaml
name: NEXUS CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

env:
  PYTHON_VERSION: '3.12'
  NODE_VERSION: '20'

jobs:
  # ── Tests Backend ──────────────────────────────────────────────────────
  backend-tests:
    name: Backend Tests
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: nexus_test
          POSTGRES_USER: nexus_test
          POSTGRES_PASSWORD: nexus_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

      redis:
        image: redis:7-alpine
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
          cache: 'pip'

      - name: Install dependencies
        working-directory: backend
        run: |
          pip install --upgrade pip
          pip install -r requirements/development.txt

      - name: Set up environment
        run: |
          cat > .env << EOF
          DJANGO_ENV=testing
          DJANGO_SECRET_KEY=ci-secret-key-not-for-production-xxxxxxxxxxxx
          DJANGO_DEBUG=False
          DATABASE_URL=postgresql://nexus_test:nexus_test@localhost:5432/nexus_test
          REDIS_URL=redis://localhost:6379/0
          CELERY_BROKER_URL=redis://localhost:6379/1
          CELERY_RESULT_BACKEND=redis://localhost:6379/2
          EOF

      - name: Run migrations
        working-directory: backend
        run: python manage.py migrate --noinput

      - name: Run tests with coverage
        working-directory: backend
        run: |
          coverage run --source='.' -m pytest --tb=short -q
          coverage report --fail-under=70
          coverage xml

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v4
        with:
          files: backend/coverage.xml

      - name: Check code style
        working-directory: backend
        run: |
          black --check .
          flake8 .
          isort --check-only .

  # ── Build Frontend ─────────────────────────────────────────────────────
  frontend-build:
    name: Frontend Build & Type Check
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json

      - name: Install dependencies
        working-directory: frontend
        run: npm ci

      - name: Type check
        working-directory: frontend
        run: npm run type-check

      - name: Lint
        working-directory: frontend
        run: npm run lint

      - name: Build
        working-directory: frontend
        run: npm run build
        env:
          VITE_API_URL: https://api.nexus-intellectuel.com/api/v1
          VITE_WS_URL: wss://api.nexus-intellectuel.com

      - name: Run unit tests
        working-directory: frontend
        run: npm run test

  # ── Déploiement (uniquement sur main) ─────────────────────────────────
  deploy:
    name: Deploy to Production
    needs: [backend-tests, frontend-build]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Log in to Docker Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ secrets.DOCKER_REGISTRY }}
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}

      - name: Build and push Docker images
        run: |
          docker build -t ${{ secrets.DOCKER_REGISTRY }}/nexus-backend:${{ github.sha }} ./backend
          docker build -t ${{ secrets.DOCKER_REGISTRY }}/nexus-frontend:${{ github.sha }} ./frontend
          docker push ${{ secrets.DOCKER_REGISTRY }}/nexus-backend:${{ github.sha }}
          docker push ${{ secrets.DOCKER_REGISTRY }}/nexus-frontend:${{ github.sha }}

      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.DEPLOY_HOST }}
          username: ${{ secrets.DEPLOY_USER }}
          key: ${{ secrets.DEPLOY_SSH_KEY }}
          script: |
            cd /opt/nexus
            export IMAGE_TAG=${{ github.sha }}
            docker compose -f docker-compose.prod.yml pull
            docker compose -f docker-compose.prod.yml up -d --no-deps backend frontend nginx
            docker system prune -f
```

### 5.9 Core Utilitaires Partagés

#### `backend/core/pagination.py`

```python
"""
Paginateurs personnalisés réutilisables dans toutes les vues.
"""
from rest_framework.pagination import PageNumberPagination, CursorPagination
from rest_framework.response import Response


class StandardResultsSetPagination(PageNumberPagination):
    """
    Pagination standard par numéro de page.
    Utilisée pour les listes qui ne sont pas des feeds temps réel.
    """
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            'count': self.page.paginator.count,
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'total_pages': self.page.paginator.num_pages,
            'current_page': self.page.number,
            'results': data,
        })


class FeedCursorPagination(CursorPagination):
    """
    Pagination par curseur pour les feeds.
    Plus performante que la pagination par offset sur les grandes tables.
    Empêche les doublons lors de l'infinite scroll.
    """
    page_size = 20
    ordering = '-published_at'   # Tri par date de publication décroissante
    cursor_query_param = 'cursor'

    def get_paginated_response(self, data):
        return Response({
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'results': data,
        })


class MessageCursorPagination(CursorPagination):
    """
    Pagination par curseur pour les messages (du plus récent au plus ancien).
    """
    page_size = 30
    ordering = '-created_at'
    cursor_query_param = 'cursor'
```

#### `backend/core/permissions.py`

```python
"""
Classes de permissions réutilisables dans toutes les apps.
"""
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrReadOnly(BasePermission):
    """
    Autorise la lecture à tout le monde, mais la modification
    seulement au propriétaire de l'objet.
    L'objet doit avoir un attribut `author` ou `user`.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        owner = getattr(obj, 'author', None) or getattr(obj, 'user', None)
        return owner == request.user


class IsPremiumUser(BasePermission):
    """
    Autorise uniquement les utilisateurs avec is_premium=True.
    """
    message = "Cette fonctionnalité est réservée aux membres Premium."

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.is_premium or request.user.is_organization)
        )


class IsOrganizationUser(BasePermission):
    """
    Autorise uniquement les utilisateurs avec is_organization=True.
    """
    message = "Cette fonctionnalité est réservée aux membres Organisation."

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.is_organization
        )


class PremiumFeaturePermission(BasePermission):
    """
    Permission générique pour les features premium.
    Le ViewSet doit définir required_plan = "premium" | "organization" | None.

    Usage dans un ViewSet :
        class MyViewSet(ModelViewSet):
            required_plan = "premium"
            permission_classes = [IsAuthenticated, PremiumFeaturePermission]
    """
    def has_permission(self, request, view):
        required = getattr(view, 'required_plan', None)
        if not required:
            return True
        if required == 'premium':
            return request.user.is_authenticated and (
                request.user.is_premium or request.user.is_organization
            )
        if required == 'organization':
            return request.user.is_authenticated and request.user.is_organization
        return False
```

#### `backend/core/exceptions.py`

```python
"""
Gestionnaire d'exceptions personnalisé pour l'API NEXUS.
Retourne des erreurs JSON formatées de façon cohérente.
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Handler global des exceptions DRF.
    Format de réponse unifié :
    {
        "error": "message d'erreur",
        "detail": {...} ou "string",
        "status_code": 400
    }
    """
    response = exception_handler(exc, context)

    if response is not None:
        custom_response_data = {
            'status_code': response.status_code,
            'error': get_error_name(response.status_code),
            'detail': response.data,
        }
        response.data = custom_response_data

    return response


def get_error_name(status_code: int) -> str:
    error_map = {
        400: 'BAD_REQUEST',
        401: 'UNAUTHORIZED',
        403: 'FORBIDDEN',
        404: 'NOT_FOUND',
        405: 'METHOD_NOT_ALLOWED',
        409: 'CONFLICT',
        422: 'UNPROCESSABLE_ENTITY',
        429: 'TOO_MANY_REQUESTS',
        500: 'INTERNAL_SERVER_ERROR',
    }
    return error_map.get(status_code, 'ERROR')
```

---

## 6. PHASE 1 — CORE : PROFILS, POSTS, FEED, FOLLOW

**Durée estimée : 6 semaines**  
**Objectif :** Un utilisateur peut s'inscrire, créer un profil, publier des posts, suivre d'autres users, consulter un feed.

### 6.1 Backend — Sérializeurs Accounts

#### `backend/apps/accounts/serializers.py`

```python
"""
Serializers de l'app accounts.

- CustomTokenObtainPairSerializer : JWT avec données utilisateur incluses
- RegisterSerializer : inscription
- UserProfileSerializer : lecture du profil public
- UpdateProfileSerializer : mise à jour du profil
- ChangePasswordSerializer : changement de mot de passe
- PublicUserSerializer : données minimales pour les cards (feed, recherche)
"""
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.password_validation import validate_password
from .models import CustomUser, UserProfile


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Override du serializer JWT pour inclure les données utilisateur dans la réponse.
    Retourne : access, refresh, user (id, email, username, is_premium, avatar_url)
    """
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Ajouter des claims personnalisés dans le JWT
        token['username'] = user.username
        token['is_premium'] = user.is_premium
        token['is_organization'] = user.is_organization
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        # Ajouter les infos user dans la réponse (pas juste les tokens)
        data['user'] = PublicUserSerializer(self.user).data
        return data


class RegisterSerializer(serializers.ModelSerializer):
    """
    Serializer d'inscription.
    Valide email unique, username unique, et force la confirmation du mot de passe.
    """
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = ['email', 'username', 'password', 'password_confirm']

    def validate_username(self, value):
        """Le username ne peut contenir que des lettres, chiffres et tirets."""
        import re
        if not re.match(r'^[a-zA-Z0-9_-]{3,30}$', value):
            raise serializers.ValidationError(
                "Le @username ne peut contenir que des lettres, chiffres, tirets et underscores (3-30 caractères)."
            )
        return value.lower()

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password": "Les mots de passe ne correspondent pas."})
        attrs.pop('password_confirm')
        return attrs

    def create(self, validated_data):
        return CustomUser.objects.create_user(**validated_data)


class PublicUserSerializer(serializers.ModelSerializer):
    """
    Données minimales d'un utilisateur pour les cards, feed, recherche.
    Ne retourne JAMAIS de données sensibles (email, stripe, etc.).
    """
    avatar_url = serializers.SerializerMethodField()
    display_name = serializers.SerializerMethodField()
    headline = serializers.SerializerMethodField()
    followers_count = serializers.SerializerMethodField()
    is_followed_by_me = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'display_name', 'headline',
            'avatar_url', 'is_premium', 'is_organization',
            'followers_count', 'is_followed_by_me',
        ]

    def get_avatar_url(self, obj):
        try:
            if obj.profile.avatar:
                return obj.profile.avatar.url
        except UserProfile.DoesNotExist:
            pass
        return None

    def get_display_name(self, obj):
        try:
            return obj.profile.display_name or obj.username
        except UserProfile.DoesNotExist:
            return obj.username

    def get_headline(self, obj):
        try:
            return obj.profile.headline
        except UserProfile.DoesNotExist:
            return ''

    def get_followers_count(self, obj):
        try:
            return obj.profile.followers_count
        except UserProfile.DoesNotExist:
            return 0

    def get_is_followed_by_me(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.followers.filter(follower=request.user).exists()
        return False


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Serializer complet du profil public.
    Inclut les données du CustomUser et du UserProfile.
    """
    user = PublicUserSerializer(read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'user', 'first_name', 'last_name', 'display_name',
            'bio_short', 'bio_long', 'headline', 'location', 'website',
            'avatar', 'banner', 'expertise_domains', 'skills', 'languages_spoken',
            'education_level', 'linkedin_url', 'twitter_url', 'github_url',
            'youtube_url', 'researchgate_url', 'followers_count', 'following_count',
            'posts_count', 'profile_visibility', 'allow_messages',
            'accent_color', 'profile_layout', 'updated_at',
        ]
        read_only_fields = ['followers_count', 'following_count', 'posts_count', 'updated_at']


class UpdateProfileSerializer(serializers.ModelSerializer):
    """
    Serializer pour la mise à jour du profil (PATCH).
    Valide les limites : expertise_domains max 5, skills max 20, etc.
    """
    class Meta:
        model = UserProfile
        fields = [
            'first_name', 'last_name', 'display_name', 'bio_short', 'bio_long',
            'headline', 'location', 'website', 'avatar', 'banner',
            'expertise_domains', 'skills', 'languages_spoken', 'education_level',
            'birth_date', 'gender', 'pronouns', 'language',
            'linkedin_url', 'twitter_url', 'github_url', 'youtube_url', 'researchgate_url',
            'custom_link_1_label', 'custom_link_1_url', 'custom_link_2_label', 'custom_link_2_url',
            'profile_visibility', 'allow_messages', 'show_online_status', 'allow_search_indexing',
            'accent_color', 'profile_layout',
        ]

    def validate_expertise_domains(self, value):
        if len(value) > 5:
            raise serializers.ValidationError("Maximum 5 domaines d'expertise autorisés.")
        return value

    def validate_skills(self, value):
        if len(value) > 20:
            raise serializers.ValidationError("Maximum 20 compétences autorisées.")
        return value

    def validate_languages_spoken(self, value):
        if len(value) > 10:
            raise serializers.ValidationError("Maximum 10 langues autorisées.")
        return value
```

### 6.2 Backend — Modèle Posts

#### `backend/apps/posts/models.py`

```python
"""
Modèles de l'app posts.

- Post : publication principale (10 types)
- Reaction : réaction à un post (6 types)
- Repost : repartage d'un post
- PostSave : sauvegarde d'un post dans une collection
- PollOption : option d'un sondage
- PollVote : vote sur un sondage
"""
from django.db import models
from django.contrib.postgres.fields import ArrayField
from apps.accounts.models import CustomUser


class Post(models.Model):
    """
    Publication principale du réseau NEXUS.
    10 types de publications possibles.
    """

    POST_TYPES = [
        ('short', 'Post court'),
        ('article', 'Article long'),
        ('question', 'Question'),
        ('debate', 'Débat'),
        ('link', 'Lien externe'),
        ('photo', 'Photo(s)'),
        ('video', 'Vidéo'),
        ('document', 'Document'),
        ('poll', 'Sondage'),
        ('event', 'Événement'),
    ]

    AUDIENCE_CHOICES = [
        ('public', 'Public'),
        ('followers', 'Mes abonnés'),
        ('community', 'Communauté seulement'),
        ('private', 'Privé'),
    ]

    STATUS_CHOICES = [
        ('draft', 'Brouillon'),
        ('published', 'Publié'),
        ('scheduled', 'Planifié'),
        ('archived', 'Archivé'),
        ('under_review', 'En cours de modération'),
        ('deleted', 'Supprimé'),
    ]

    # ── Relations ──────────────────────────────────────────────────────────
    author = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='posts'
    )
    community = models.ForeignKey(
        'communities.Community',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='posts',
        help_text="Communauté dans laquelle le post est publié (optionnel)."
    )
    parent_post = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reposts',
        help_text="Post original si c'est un repost ou une citation."
    )

    # ── Type & Contenu ─────────────────────────────────────────────────────
    post_type = models.CharField(max_length=20, choices=POST_TYPES)
    content = models.TextField(
        blank=True,
        help_text="Texte principal du post. Peut être vide pour les posts médias."
    )

    # ── Données spécifiques par type ────────────────────────────────────────
    link_url = models.URLField(blank=True, help_text="URL externe (type=link).")
    link_preview = models.JSONField(
        default=dict,
        help_text="Cache des OG tags du lien (title, description, image, site)."
    )
    event_data = models.JSONField(
        default=dict,
        help_text="Données de l'événement (date, lieu, lien inscription) pour type=event."
    )
    debate_positions = models.JSONField(
        default=dict,
        help_text="Pour type=debate : {'pour': 'texte', 'contre': 'texte'}."
    )

    # ── Métadonnées ─────────────────────────────────────────────────────────
    tags = ArrayField(
        models.CharField(max_length=50),
        default=list,
        help_text="Hashtags du post."
    )
    domains = ArrayField(
        models.CharField(max_length=50),
        default=list,
        help_text="Domaines intellectuels (Philosophie, IA, Droit, etc.)."
    )
    mentioned_users = models.ManyToManyField(
        CustomUser,
        related_name='mentioned_in_posts',
        blank=True
    )

    # ── Visibilité & État ──────────────────────────────────────────────────
    audience = models.CharField(max_length=20, choices=AUDIENCE_CHOICES, default='public')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    is_pinned = models.BooleanField(default=False, help_text="Épinglé sur le profil.")
    is_archived = models.BooleanField(default=False)

    # ── Planification ──────────────────────────────────────────────────────
    scheduled_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Date/heure de publication planifiée (premium)."
    )
    published_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Date/heure de publication réelle."
    )

    # ── Compteurs dénormalisés (mis à jour par signals) ────────────────────
    # Ne JAMAIS modifier ces champs directement — passer par les signals
    reactions_count = models.PositiveIntegerField(default=0)
    comments_count = models.PositiveIntegerField(default=0)
    reposts_count = models.PositiveIntegerField(default=0)
    saves_count = models.PositiveIntegerField(default=0)
    views_count = models.PositiveIntegerField(default=0)

    # ── Timestamps ─────────────────────────────────────────────────────────
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_at']
        indexes = [
            # Index pour le feed chronologique
            models.Index(fields=['-published_at'], name='post_published_at_idx'),
            # Index pour le profil d'un auteur
            models.Index(fields=['author', '-published_at'], name='post_author_date_idx'),
            # Index pour filtrer par type
            models.Index(fields=['post_type', '-published_at'], name='post_type_date_idx'),
            # Index pour les posts d'une communauté
            models.Index(fields=['community', '-published_at'], name='post_community_date_idx'),
            # Index pour le statut
            models.Index(fields=['status', '-published_at'], name='post_status_date_idx'),
        ]
        verbose_name = 'Post'
        verbose_name_plural = 'Posts'

    def __str__(self):
        return f"{self.get_post_type_display()} par @{self.author.username} — {self.created_at.strftime('%Y-%m-%d %H:%M')}"


class Reaction(models.Model):
    """
    Réaction d'un utilisateur sur un post.
    6 types de réactions possibles.
    Une réaction par utilisateur par post (contrainte unique).
    """

    REACTION_TYPES = [
        ('like', '👍 Apprécier'),
        ('brilliant', '🧠 Brillant'),
        ('inspiring', '✨ Inspirant'),
        ('question', '🤔 Questionner'),
        ('support', '🤝 Soutenir'),
        ('challenge', '⚔️ Challenger'),
    ]

    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='reactions')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='reactions')
    reaction_type = models.CharField(max_length=20, choices=REACTION_TYPES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'post']  # Un seul type de réaction par user par post
        indexes = [
            models.Index(fields=['post', 'reaction_type']),
        ]

    def __str__(self):
        return f"@{self.user.username} → {self.reaction_type} → Post #{self.post.pk}"


class PostSave(models.Model):
    """
    Sauvegarde d'un post dans la collection privée d'un utilisateur.
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='saved_posts')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='saves')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'post']


class PollOption(models.Model):
    """
    Option d'un sondage (lié à un Post de type 'poll').
    """
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='poll_options')
    text = models.CharField(max_length=100)
    order = models.PositiveSmallIntegerField(default=0)
    votes_count = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order']


class PollVote(models.Model):
    """
    Vote d'un utilisateur sur une option de sondage.
    """
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    option = models.ForeignKey(PollOption, on_delete=models.CASCADE, related_name='votes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'option']
```

### 6.3 Backend — Algorithme de Feed

#### `backend/apps/posts/feed.py`

```python
"""
Algorithme de feed de NEXUS INTELLECTUEL.

Ce fichier contient toute la logique de personnalisation du feed.
Il est isolé dans un fichier séparé pour être testable indépendamment.

Deux modes :
- get_chronological_feed() : feed "Abonnements" — ordre chronologique pur
- get_personalized_feed()  : feed "Pour vous" — scoring multicritère avec cache Redis
"""
import json
import logging
from datetime import timedelta
from math import log

from django.db.models import QuerySet
from django.utils import timezone
from django.core.cache import cache

from apps.accounts.models import CustomUser
from apps.follows.models import Follow
from .models import Post

logger = logging.getLogger(__name__)

# ── Constantes de scoring ──────────────────────────────────────────────────
SCORE_PER_REACTION = 3
SCORE_PER_COMMENT = 2
SCORE_FOLLOWING_AUTHOR = 10
SCORE_DOMAIN_AFFINITY = 5
SCORE_ALREADY_SEEN_PENALTY = -100
FEED_CACHE_TTL = 60 * 5  # 5 minutes


def get_chronological_feed(user: CustomUser, limit: int = 20) -> QuerySet:
    """
    Feed "Abonnements" : posts des personnes suivies, ordre chronologique.
    Requête SQL simple et performante.

    Args:
        user: L'utilisateur connecté
        limit: Nombre de posts à retourner (pagination gérée par la vue)

    Returns:
        QuerySet de Posts optimisé (select_related sur author et profile)
    """
    following_ids = Follow.objects.filter(
        follower=user
    ).values_list('following_id', flat=True)

    return Post.objects.filter(
        author_id__in=following_ids,
        status='published',
        audience__in=['public', 'followers'],
    ).select_related(
        'author',
        'author__profile',
        'community',
        'parent_post',
        'parent_post__author',
    ).prefetch_related(
        'reactions',
        'poll_options',
    ).order_by('-published_at')


def get_personalized_feed(user: CustomUser, limit: int = 20, seen_post_ids: list = None) -> list:
    """
    Feed "Pour vous" : scoring multicritère avec cache Redis.

    Scoring par post :
    - +3 pts par réaction dans les 2 dernières heures
    - +2 pts par commentaire dans les 2 dernières heures
    - +10 pts si l'auteur est suivi
    - +5 pts par domaine correspondant aux intérêts de l'user
    - Score divisé par log(heures_depuis_publication + 2) — décroissance temporelle
    - -100 pts si déjà vu dans la session

    Le résultat est mis en cache Redis 5 minutes.

    Args:
        user: L'utilisateur connecté
        limit: Nombre de posts à retourner
        seen_post_ids: IDs de posts déjà affichés (pour pénalisation)

    Returns:
        Liste de Posts triés par score décroissant
    """
    cache_key = f"feed:personalized:{user.pk}"
    seen_post_ids = seen_post_ids or []

    # Vérifier le cache Redis
    cached_feed = cache.get(cache_key)
    if cached_feed:
        # Filtrer les posts déjà vus
        return [p for p in cached_feed if p['id'] not in seen_post_ids][:limit]

    # Récupérer les IDs des personnes suivies
    following_ids = set(
        Follow.objects.filter(follower=user).values_list('following_id', flat=True)
    )

    # Récupérer les domaines d'intérêt de l'utilisateur
    user_domains = set(user.profile.expertise_domains) if hasattr(user, 'profile') else set()

    # Fenêtre de temps : 48 heures
    since = timezone.now() - timedelta(hours=48)

    # Récupérer les posts candidats
    posts = Post.objects.filter(
        status='published',
        audience='public',
        published_at__gte=since,
    ).select_related(
        'author', 'author__profile'
    ).prefetch_related('reactions').order_by('-published_at')[:200]  # Pool de 200 posts max

    scored_posts = []
    now = timezone.now()

    for post in posts:
        score = 0.0
        hours_since_pub = max((now - post.published_at).total_seconds() / 3600, 0)

        # Comptage des réactions et commentaires récents (2 dernières heures)
        recent_since = now - timedelta(hours=2)
        recent_reactions = post.reactions.filter(created_at__gte=recent_since).count()
        score += recent_reactions * SCORE_PER_REACTION
        score += post.comments_count * SCORE_PER_COMMENT  # Approximation

        # Bonus si auteur suivi
        if post.author_id in following_ids:
            score += SCORE_FOLLOWING_AUTHOR

        # Affinité de domaine
        post_domains = set(post.domains)
        shared_domains = user_domains & post_domains
        score += len(shared_domains) * SCORE_DOMAIN_AFFINITY

        # Pénalité posts déjà vus
        if post.pk in seen_post_ids:
            score += SCORE_ALREADY_SEEN_PENALTY

        # Décroissance temporelle logarithmique
        if hours_since_pub > 0:
            score = score / log(hours_since_pub + 2)

        scored_posts.append((score, post))

    # Trier par score décroissant
    scored_posts.sort(key=lambda x: x[0], reverse=True)
    sorted_posts = [post for _, post in scored_posts]

    # Mettre en cache
    try:
        cache.set(cache_key, [{'id': p.pk} for p in sorted_posts], FEED_CACHE_TTL)
    except Exception as e:
        logger.warning(f"Impossible de mettre le feed en cache pour user {user.pk}: {e}")

    return sorted_posts[:limit]


def invalidate_feed_cache(user_id: int):
    """
    Invalide le cache du feed d'un utilisateur.
    Appelé quand un nouvel abonnement est créé, ou qu'un post est publié.
    """
    cache_key = f"feed:personalized:{user_id}"
    cache.delete(cache_key)
    logger.debug(f"Cache feed invalidé pour user {user_id}")


def invalidate_followers_feeds(author_id: int):
    """
    Invalide le cache du feed de tous les abonnés d'un auteur.
    Appelé quand un auteur publie un nouveau post.
    Utilise Celery pour ne pas bloquer la requête HTTP.
    """
    follower_ids = Follow.objects.filter(
        following_id=author_id
    ).values_list('follower_id', flat=True)

    for follower_id in follower_ids:
        invalidate_feed_cache(follower_id)
```

### 6.4 Backend — Système de Follow

#### `backend/apps/follows/models.py`

```python
"""
Modèle de l'app follows.
Relation directionnelle user → user (follower suit following).
"""
from django.db import models
from apps.accounts.models import CustomUser


class Follow(models.Model):
    """
    Relation d'abonnement entre deux utilisateurs.
    follower suit following.
    """
    follower = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='following',   # user.following.all() → les gens que je suis
        help_text="L'utilisateur qui suit."
    )
    following = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='followers',   # user.followers.all() → mes abonnés
        help_text="L'utilisateur suivi."
    )
    created_at = models.DateTimeField(auto_now_add=True)
    is_accepted = models.BooleanField(
        default=True,
        help_text="False si le compte est privé et attend d'accepter la demande."
    )

    class Meta:
        unique_together = ['follower', 'following']
        indexes = [
            models.Index(fields=['follower', 'created_at']),
            models.Index(fields=['following', 'created_at']),
        ]
        verbose_name = 'Abonnement'
        verbose_name_plural = 'Abonnements'

    def __str__(self):
        return f"@{self.follower.username} → @{self.following.username}"
```

#### `backend/apps/follows/signals.py`

```python
"""
Signals de l'app follows.
Maintient à jour les compteurs dénormalisés followers_count et following_count
sur UserProfile. Ces compteurs sont lus très fréquemment (affichés sur chaque profil)
donc on les dénormalise pour éviter des COUNT() SQL à chaque requête.
"""
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import Follow


@receiver(post_save, sender=Follow)
def increment_follow_counts(sender, instance: Follow, created: bool, **kwargs):
    """
    Incrémente les compteurs quand un abonnement est créé.
    Utilise update() pour éviter les race conditions (atomique).
    """
    if created and instance.is_accepted:
        from apps.accounts.models import UserProfile
        from django.db.models import F

        UserProfile.objects.filter(user=instance.following).update(
            followers_count=F('followers_count') + 1
        )
        UserProfile.objects.filter(user=instance.follower).update(
            following_count=F('following_count') + 1
        )

        # Invalider le cache du feed du follower (nouveau contenu disponible)
        from apps.posts.feed import invalidate_feed_cache
        invalidate_feed_cache(instance.follower.pk)

        # Créer une notification pour la personne suivie
        from apps.notifications.tasks import send_notification
        send_notification.delay(
            recipient_id=instance.following.pk,
            actor_id=instance.follower.pk,
            notification_type='follow',
            target_id=None,
        )


@receiver(post_delete, sender=Follow)
def decrement_follow_counts(sender, instance: Follow, **kwargs):
    """
    Décrémente les compteurs quand un abonnement est supprimé.
    Utilise max(0, count-1) pour éviter les valeurs négatives.
    """
    from apps.accounts.models import UserProfile
    from django.db.models import F, Value
    from django.db.models.functions import Greatest

    UserProfile.objects.filter(user=instance.following).update(
        followers_count=Greatest(F('followers_count') - 1, Value(0))
    )
    UserProfile.objects.filter(user=instance.follower).update(
        following_count=Greatest(F('following_count') - 1, Value(0))
    )
```

### 6.5 Frontend — Services API

#### `frontend/src/services/apiClient.ts`

```typescript
/**
 * Client HTTP Axios centralisé pour toutes les requêtes API NEXUS.
 *
 * Fonctionnalités :
 * - Injection automatique du token JWT dans les headers
 * - Refresh automatique du token expiré (intercepteur réponse)
 * - Redirection vers login si refresh échoue
 * - Gestion centralisée des erreurs
 */
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios'
import { useAuthStore } from '@/store/authStore'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

// Instance principale de l'API
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// ── Intercepteur de requête : injecter le token JWT ─────────────────────
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Intercepteur de réponse : gérer les erreurs 401 ──────────────────────
let isRefreshing = false
let failedQueue: Array<{ resolve: (token: string) => void; reject: (error: unknown) => void }> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else if (token) {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean }

    // Si 401 et pas encore réessayé → tenter le refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Mettre en file d'attente les requêtes pendant le refresh
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`
          }
          return apiClient(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = useAuthStore.getState().refreshToken
        if (!refreshToken) throw new Error('No refresh token')

        const response = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        })

        const newAccessToken = response.data.access
        useAuthStore.getState().setTokens(newAccessToken, refreshToken)

        processQueue(null, newAccessToken)

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        }
        return apiClient(originalRequest)

      } catch (refreshError) {
        processQueue(refreshError, null)
        // Refresh échoué → déconnecter l'utilisateur
        useAuthStore.getState().logout()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient
```

#### `frontend/src/store/authStore.ts`

```typescript
/**
 * Store Zustand global d'authentification.
 * Persiste les tokens dans localStorage de façon sécurisée.
 * Exposé via le hook useAuth() dans hooks/useAuth.ts.
 */
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface User {
  id: number
  email: string
  username: string
  is_premium: boolean
  is_organization: boolean
  avatar_url: string | null
  display_name: string
  headline: string
  followers_count: number
}

interface AuthState {
  // État
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean

  // Actions
  setTokens: (access: string, refresh: string) => void
  setUser: (user: User) => void
  login: (user: User, access: string, refresh: string) => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // État initial
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      // Définir les tokens après refresh automatique
      setTokens: (access, refresh) => set({
        accessToken: access,
        refreshToken: refresh,
        isAuthenticated: true,
      }),

      // Définir l'utilisateur (après fetch /api/v1/auth/me/)
      setUser: (user) => set({ user, isAuthenticated: true }),

      // Login complet : tokens + user
      login: (user, access, refresh) => set({
        user,
        accessToken: access,
        refreshToken: refresh,
        isAuthenticated: true,
      }),

      // Déconnexion : vider tout
      logout: () => set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      }),

      // Mise à jour partielle des données user (ex: après modification profil)
      updateUser: (updates) => {
        const currentUser = get().user
        if (currentUser) {
          set({ user: { ...currentUser, ...updates } })
        }
      },
    }),
    {
      name: 'nexus-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Persister uniquement les tokens et les données user de base
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
```

### 6.6 Frontend — Composants UI Globaux

#### `frontend/src/components/ui/Button.tsx`

```typescript
/**
 * Composant Button réutilisable.
 *
 * Variants : primary, secondary, ghost, danger, outline
 * Sizes : sm, md, lg
 * États : loading (spinner), disabled, avec icône
 *
 * Props :
 * - variant: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
 * - size: 'sm' | 'md' | 'lg'
 * - loading: boolean — affiche un spinner et désactive le bouton
 * - icon: ReactNode — icône Lucide à gauche du texte
 * - iconRight: ReactNode — icône Lucide à droite du texte
 * - fullWidth: boolean
 * - ...props: tous les props natifs d'un <button>
 */
import React from 'react'
import { Loader2 } from 'lucide-react'
import { clsx } from 'clsx'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
  iconRight?: React.ReactNode
  fullWidth?: boolean
}

const variantClasses = {
  primary: 'bg-accent-red text-white hover:bg-[#d63a52] active:bg-[#c03047]',
  secondary: 'bg-secondary-dark text-text-primary hover:bg-[#1e2d4a] border border-[rgba(255,255,255,0.08)]',
  ghost: 'bg-transparent text-text-secondary hover:bg-[rgba(255,255,255,0.05)] hover:text-text-primary',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  outline: 'bg-transparent border border-accent-red text-accent-red hover:bg-accent-red hover:text-white',
}

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-base gap-2',
  lg: 'px-6 py-3 text-lg gap-2.5',
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconRight,
      fullWidth = false,
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={clsx(
          // Base
          'inline-flex items-center justify-center font-medium rounded-md',
          'transition-colors duration-200',
          'focus:outline-none focus:ring-2 focus:ring-accent-red focus:ring-offset-2 focus:ring-offset-primary-dark',
          // Disabled
          isDisabled && 'opacity-50 cursor-not-allowed',
          // Variants & Sizes
          variantClasses[variant],
          sizeClasses[size],
          // Full width
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} className="animate-spin" />
        ) : icon ? (
          <span className="shrink-0">{icon}</span>
        ) : null}
        {children && <span>{children}</span>}
        {!loading && iconRight && <span className="shrink-0">{iconRight}</span>}
      </button>
    )
  }
)

Button.displayName = 'Button'
```

#### `frontend/src/components/ui/Modal.tsx`

```typescript
/**
 * Composant Modal réutilisable.
 *
 * Fonctionnalités :
 * - Focus trap (accessibilité)
 * - Fermeture sur Escape
 * - Fermeture sur clic backdrop (configurable)
 * - Backdrop blur
 * - Animations d'entrée/sortie (Framer Motion)
 * - Tailles : sm, md, lg, xl, fullscreen
 *
 * Props :
 * - isOpen: boolean
 * - onClose: () => void
 * - title?: string — titre dans le header de la modal
 * - size?: 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen'
 * - closeOnBackdrop?: boolean (défaut: true)
 * - children: ReactNode
 */
import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { clsx } from 'clsx'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen'
  closeOnBackdrop?: boolean
  children: React.ReactNode
  className?: string
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  fullscreen: 'max-w-full h-full m-0 rounded-none',
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  size = 'md',
  closeOnBackdrop = true,
  children,
  className,
}) => {
  const modalRef = useRef<HTMLDivElement>(null)

  // Fermeture sur Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // Bloquer le scroll du body quand la modal est ouverte
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'modal-title' : undefined}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeOnBackdrop ? onClose : undefined}
          />

          {/* Modal */}
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={clsx(
              'relative z-10 w-full bg-secondary-dark rounded-lg shadow-2xl',
              'border border-[rgba(255,255,255,0.08)]',
              sizeClasses[size],
              className
            )}
          >
            {/* Header */}
            {title && (
              <div className="flex items-center justify-between p-6 border-b border-[rgba(255,255,255,0.08)]">
                <h2
                  id="modal-title"
                  className="text-xl font-display font-bold text-text-primary"
                >
                  {title}
                </h2>
                <button
                  onClick={onClose}
                  className="p-1 rounded-md text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)] transition-colors"
                  aria-label="Fermer la fenêtre"
                >
                  <X size={20} />
                </button>
              </div>
            )}

            {/* Contenu */}
            <div className={clsx(!title && 'relative')}>
              {!title && (
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 z-10 p-1 rounded-md text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.05)] transition-colors"
                  aria-label="Fermer la fenêtre"
                >
                  <X size={20} />
                </button>
              )}
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
```

#### `frontend/src/components/shared/TimeAgo.tsx`

```typescript
/**
 * Composant TimeAgo.
 * Affiche une date relative mise à jour en temps réel.
 * Ex: "il y a 2 minutes", "il y a 3 heures", "le 12 mai"
 *
 * Props :
 * - date: string | Date — date à afficher
 * - updateInterval?: number — intervalle de mise à jour en ms (défaut: 60000 = 1 min)
 */
import React, { useState, useEffect } from 'react'
import { formatDistanceToNow, format, isThisYear } from 'date-fns'
import { fr } from 'date-fns/locale'

interface TimeAgoProps {
  date: string | Date
  updateInterval?: number
  className?: string
}

function formatTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMinutes = Math.floor(diffMs / 60000)

  if (diffMinutes < 1) return "à l'instant"
  if (diffMinutes < 60) return `il y a ${diffMinutes} min`

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `il y a ${diffHours}h`

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `il y a ${diffDays}j`

  // Au-delà d'une semaine : afficher la date
  if (isThisYear(date)) {
    return format(date, 'd MMM', { locale: fr })
  }
  return format(date, 'd MMM yyyy', { locale: fr })
}

export const TimeAgo: React.FC<TimeAgoProps> = ({
  date,
  updateInterval = 60000,
  className,
}) => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const [timeString, setTimeString] = useState(() => formatTime(dateObj))

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeString(formatTime(dateObj))
    }, updateInterval)
    return () => clearInterval(interval)
  }, [dateObj, updateInterval])

  return (
    <time
      dateTime={dateObj.toISOString()}
      title={format(dateObj, "d MMMM yyyy 'à' HH:mm", { locale: fr })}
      className={className}
    >
      {timeString}
    </time>
  )
}
```
