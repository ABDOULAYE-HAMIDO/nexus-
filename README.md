# NEXUS

Réseau social professionnel de nouvelle génération — Django + React + WebSocket.

## Stack

| Couche | Technologie |
|---|---|
| Backend | Django 5, Django REST Framework, Channels (Daphne) |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Query |
| Base de données | PostgreSQL 16 |
| Cache / Broker | Redis 7 |
| Search | Elasticsearch 8 |
| Stockage | MinIO / S3 |
| Async | Celery + Celery Beat |
| Mobile | Expo (React Native) |

## Prérequis

- Python 3.12+
- Node.js 20+
- PostgreSQL 16
- Redis 7

## Installation rapide

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements/development.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver

# Frontend
cd frontend
npm install
npm run dev
```

## Variables d'environnement

Copier `.env.example` vers `.env` et ajuster :

```bash
cp .env.example .env
```

Variables essentielles :
- `DJANGO_SECRET_KEY` — Clé secrète Django (obligatoire en prod)
- `DATABASE_URL` — Connexion PostgreSQL
- `REDIS_URL` — Connexion Redis
- `STRIPE_SECRET_KEY` — Paiements (optionnel en dev)
- `OPENAI_API_KEY` — IA (optionnel en dev)
- `VITE_API_URL` — URL de l'API frontend

## Tests

```bash
cd backend
pytest              # 130+ tests, 0 échec

cd frontend
npm run tsc --noEmit # 0 erreur TypeScript
```

## Docker (production)

```bash
docker compose -f infra/docker-compose.prod.yml up -d
```

## CI/CD

GitHub Actions (`.github/workflows/ci.yml`) :
1. Lint + TypeScript
2. Tests backend (pytest)
3. Build images Docker
4. Déploiement SSH

## Architecture

```
nexus/
├── backend/
│   ├── apps/           # 16 apps Django
│   │   ├── accounts/   # Auth, profils, 2FA, export
│   │   ├── posts/      # Publications, feed
│   │   ├── comments/   # Commentaires
│   │   ├── moderation/ # Signalements
│   │   └── ...
│   ├── config/         # Settings, URLs, WSGI/ASGI
│   └── core/           # Permissions, health, utils
├── frontend/
│   ├── src/
│   │   ├── features/   # Modules par fonctionnalité
│   │   ├── components/ # UI + layout partagés
│   │   └── services/   # API client, WebSocket
│   └── public/
└── infra/
    ├── nginx/          # Reverse proxy config
    └── docker-compose.yml
```
