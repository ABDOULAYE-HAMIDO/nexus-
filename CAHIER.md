NEXUS INTELLECTUEL
Réseau Social pour Esprits Curieux & Intellectuels
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CAHIER DES CHARGES
Spécifications Techniques & Fonctionnelles — Version 1.0
Champ	Valeur
Projet	NEXUS INTELLECTUEL
Type	Réseau Social Web & Mobile
Version	1.0 — Production Ready
Date	Mai 2026
Statut	Confidentiel
Public cible	Intellectuels, Chercheurs, Étudiants, Créateurs


1. VISION & IDENTITÉ DU PROJET

1.1 Concept Central
NEXUS INTELLECTUEL est un réseau social de nouvelle génération, conçu exclusivement pour des esprits curieux, cultivés et engagés. Il ne s'agit pas d'un clone de Facebook, mais d'une plateforme profonde, élégante et stimulante où la valeur de chaque membre se mesure à la qualité de ses idées, pas au nombre de ses selfies.

Le nom NEXUS signifie « point de connexion » en latin — c'est exactement ce que ce réseau crée : des connexions profondes entre des intelligences, des disciplines, des cultures et des générations.
1.2 Proposition de Valeur Unique
•Un espace où la profondeur prime sur la superficialité
•Des discussions structurées et argumentées, pas des flamewars
•Un système de réputation basé sur la qualité intellectuelle des contributions
•Des outils de collaboration avancés : recherche commune, co-écriture, projets
•Un moteur de mise en relation par affinités intellectuelles
•Des espaces d'emploi et d'opportunités professionnelles pour les cerveaux
1.3 Valeurs Fondatrices
Valeur	Description
Profondeur	Chaque contenu doit apporter de la valeur réelle
Respect	Débat contradictoire mais toujours respectueux
Ouverture	Toutes les disciplines sont les bienvenues
Rigueur	Les affirmations doivent être sourcées et argumentées
Inclusivité	Ouvert à tous, gratuit à la base, premium pour les pros


2. STACK TECHNOLOGIQUE RECOMMANDÉE

2.1 Architecture Globale
L'architecture choisie est une architecture microservices avec une API RESTful + GraphQL, un frontend React.js et une application mobile React Native. Cette architecture garantit scalabilité, maintenabilité et performance en production.
2.2 Backend Principal
Technologie	Rôle	Justification
Django 5.x (Python)	Serveur principal / API REST	Rapide à développer, très mature, excellent ORM
Django REST Framework	Exposition des endpoints API	Standard industriel pour API REST en Python
Django Channels	WebSockets / Temps réel	Messagerie, notifications, live en temps réel
Celery + Redis	Tâches asynchrones	Envoi d'emails, traitement vidéo, notifications push
GraphQL (Graphene)	Requêtes complexes frontend	Pour le feed et les données imbriquées

2.3 Base de Données
Outil	Usage
PostgreSQL 16	Base de données principale (utilisateurs, posts, commentaires, relations)
Redis 7	Cache, sessions, files de messages WebSocket, rate limiting
Elasticsearch	Moteur de recherche avancé (posts, utilisateurs, tags, emplois)
MinIO / AWS S3	Stockage fichiers médias (photos, vidéos, documents)

2.4 Frontend Web
Technologie	Rôle
React.js 19 + Vite	SPA ultra-rapide, rechargement à chaud
TypeScript	Typage statique, moins de bugs en production
Tailwind CSS	Styling utilitaire, cohérence du design
Zustand	Gestion d'état globale (remplace Redux, plus simple)
React Query (TanStack)	Cache API, synchronisation serveur-client
Socket.IO Client	Connexion WebSocket pour temps réel
React Router v7	Navigation SPA
Framer Motion	Animations fluides et micro-interactions
i18next	Internationalisation (FR/EN/AR minimum)

2.5 Application Mobile
Technologie	Rôle
React Native 0.74 + Expo	Application iOS et Android depuis un seul codebase
Expo Router	Navigation mobile
React Native Paper	Composants UI Material Design adaptés
Expo Notifications	Push notifications
Expo AV	Lecture vidéo et audio intégrée
Expo Camera	Prise de photo / vidéo dans l'app

2.6 Authentification & Sécurité
Mécanisme	Description
JWT (JSON Web Tokens)	Authentification stateless, tokens access (15min) + refresh (30j)
OAuth 2.0	Login via Google, GitHub, LinkedIn, Microsoft
2FA (TOTP)	Double authentification optionnelle via Google Authenticator
Rate Limiting	Protection contre les abus (via Django Ratelimit + Redis)
HTTPS / TLS 1.3	Chiffrement de toutes les communications
CORS configuré	Domaines autorisés uniquement
Argon2 Password Hash	Hachage de mots de passe ultra-sécurisé

2.7 Infrastructure & DevOps
Outil	Rôle
Docker + Docker Compose	Conteneurisation de tous les services
Kubernetes (K8s)	Orchestration en production (auto-scaling)
NGINX	Reverse proxy, load balancer, serveur de fichiers statiques
GitHub Actions	CI/CD — tests automatiques + déploiement
Sentry	Monitoring des erreurs en temps réel
Prometheus + Grafana	Métriques serveur, dashboards de performance
AWS / DigitalOcean	Hébergement cloud (recommandé : AWS eu-west-3 Paris)
Cloudflare CDN	Distribution mondiale des médias, protection DDoS
Stripe	Paiements pour les abonnements premium


3. DESIGN SYSTEM & CHARTE GRAPHIQUE

3.1 Identité Visuelle
Le design de NEXUS INTELLECTUEL doit inspirer confiance, profondeur et intelligence. On évite le coloré criard des réseaux sociaux grand public. On adopte une esthétique dark, sobre, élégante — comme un salon de lecture premium.
3.2 Palette de Couleurs
Nom	Code Hex	Usage
Primary Dark	#1A1A2E	Arrière-plan principal en mode sombre
Secondary Dark	#16213E	Arrière-plan cartes et panneaux
Accent Red	#E94560	Appels à l'action principaux (CTA), alertes
Accent Blue	#0F3460	Liens, éléments secondaires
Gold / Premium	#F5A623	Badges premium, éléments distincts
Text Primary	#F0F4FF	Texte principal sur fond sombre
Text Secondary	#A0AEC0	Texte secondaire, placeholders
Success	#38A169	Confirmations, validations
Warning	#D69E2E	Avertissements
Error	#E53E3E	Erreurs, suppressions
White Mode BG	#F7F9FC	Arrière-plan mode clair
White Mode Card	#FFFFFF	Cartes en mode clair

3.3 Typographie
Famille	Usage	Tailles
Playfair Display (serif)	Titres, headings, noms de sections	H1: 48px, H2: 36px, H3: 28px
Inter (sans-serif)	Corps de texte, UI, boutons, labels	Body: 16px, Small: 14px, XS: 12px
JetBrains Mono	Code, snippets, données techniques	14px uniquement
Lora (serif)	Citations, extraits académiques	18px, italique

3.4 Grille & Espacements
•Grille: 12 colonnes sur desktop, 8 sur tablette, 4 sur mobile
•Gouttière (gap): 16px (1rem) par défaut, 24px entre sections majeures
•Espacements: 4px / 8px / 12px / 16px / 24px / 32px / 48px / 64px / 96px
•Border-radius: 4px (boutons inline), 8px (cartes), 12px (modals), 24px (profils), 50% (avatars)
•Ombres: légères pour mode clair (0 2px 8px rgba(0,0,0,0.08)), fortes pour mode sombre

3.5 Icônes
•Bibliothèque principale : Lucide Icons (open-source, cohérente, 1000+ icônes)
•Icônes sociales spécifiques : Simple Icons
•Taille standard: 20px (inline), 24px (navigation), 32px (actions majeures)
•Style: Outline pour états normaux, Filled pour états actifs/sélectionnés
•Stroke width: 1.5px pour un rendu fin et intellectuel

3.6 Modes Thèmes
•Mode sombre (dark mode) : activé par défaut — look premium
•Mode clair (light mode) : disponible, fond blanc cassé #F7F9FC
•Mode lecture : fond sépia, police agrandie, marges larges — idéal pour les longs articles
•Transition fluide entre modes : 0.3s ease-in-out sur tous les éléments
•Préférence système détectée via prefers-color-scheme


4. ARCHITECTURE DE NAVIGATION

4.1 Structure Desktop (Écran > 1024px)
4.1.1 Barre de Navigation Principale (Sidebar Gauche — fixe)
La sidebar gauche est fixe, d'une largeur de 260px en mode étendu et 72px en mode réduit (icônes seulement). Elle contient, de haut en bas :
1.Logo NEXUS (cliquable → accueil) — avec mini-logo en mode réduit
2.Barre de recherche rapide (🔍 icône SearchIcon) — s'étend en modal sur clic
3.Séparateur fin
4.Menu principal :
◦🏠 Accueil (icône Home) — Feed principal personnalisé
◦🔥 Explorer (icône Compass) — Contenu tendance, découverte
◦👥 Communautés (icône Users) — Liste des groupes rejoints + bouton créer
◦💼 Opportunités (icône Briefcase) — Emplois, collaborations, projets
◦🎓 Académie (icône BookOpen) — Articles, tutoriels, conférences
◦🔔 Notifications (icône Bell) — Badge compteur rouge si non-lues
◦💬 Messages (icône MessageCircle) — Messagerie privée, badge compteur
◦📅 Événements (icône Calendar) — Lives, webinaires, rencontres
5.Séparateur fin
6.Communautés favorites (3 à 5 max, avec avatar de la communauté)
7.Séparateur fin
8.En bas de sidebar :
◦Avatar utilisateur connecté (mini photo de profil 32px)
◦Nom + @username (tronqué si trop long)
◦Menu 3 points (⋯) — Profil, Paramètres, Aide, Déconnexion
◦Bouton bascule mode sombre/clair 🌙/☀️

4.1.2 Zone de Contenu Central
•Largeur : min 640px, max 860px, centré
•Défilement vertical indépendant de la sidebar
•Fil d'ariane (breadcrumb) pour pages profondes
•Bouton 'Retour en haut' (↑) apparaît après 400px de scroll

4.1.3 Panneau Droit — Sidebar Droite (280px)
•Widget 'Tendances' — Topics les plus discutés (5 items avec compteur)
•Widget 'Suggestions de connexion' — 3 profils recommandés par algorithme
•Widget 'Événements à venir' — Prochains 3 lives / webinaires
•Widget 'Communautés recommandées' — 3 groupes suggérés
•Barre d'état premium (si non-abonné : bannière d'upgrade discrète)
•Lien vers CGU, Politique de confidentialité, À propos

4.2 Structure Tablet (768px – 1023px)
•Sidebar gauche réduite à 72px (icônes uniquement, labels en tooltip hover)
•Sidebar droite masquée par défaut, accessible via bouton 'ℹ️ Info'
•Zone centrale prend 100% de l'espace restant
•Navigation bascule en bottom bar sur tablette portrait

4.3 Structure Mobile (< 768px)
4.3.1 Top Bar Mobile (fixe, hauteur 56px)
•Logo NEXUS (à gauche, petit)
•Barre de recherche (icône 🔍, s'ouvre en plein écran)
•Icône notification (🔔 avec badge)
•Avatar utilisateur (à droite, 36px, ouvre menu latéral)

4.3.2 Bottom Navigation Bar Mobile (fixe, hauteur 60px)
•5 icônes : Accueil | Explorer | Post (bouton + central surélevé) | Communautés | Profil
•Icône active = couleur accent + point indicateur
•Le bouton central (Publier) est mis en avant : cercle coloré, 56px
•Badge de notification sur Notifications

4.3.3 Menu Hamburger Mobile (Drawer latéral gauche)
•S'ouvre par swipe droite ou appui sur avatar
•Largeur 80% de l'écran, fond flouté sur la droite
•Contient : Profil complet, tous les liens de navigation, paramètres, déconnexion


5. PROFIL UTILISATEUR — SPÉCIFICATIONS DÉTAILLÉES

5.1 Structure de la Page Profil
5.1.1 Bannière (Cover Photo) — Zone supérieure
La bannière est une zone horizontale de 820px × 280px (desktop) / 100% × 180px (mobile), placée tout en haut du profil.
•Image personnalisable (JPG, PNG, WebP — max 5 Mo, ratio 3:1)
•Gradient par défaut si aucune bannière définie (gradient du thème choisi)
•Sur hover (desktop) : bouton 'Modifier la bannière' apparaît (crayon 🖊️ en bas à droite de la bannière)
•Sur mobile : bouton camshake appui long sur la bannière → menu apparaît
•Bouton de modification ouvre : Uploader une image | Supprimer | Choisir parmi galerie NEXUS
•L'image est recadrée via un outil de crop intégré (zoom, déplacement)

5.1.2 Photo de Profil (Avatar)
•Taille affichée : 120px (desktop), 90px (mobile) — cercle
•Position : superposée sur la bannière, décalée à gauche (24px du bord)
•Border : 4px solid couleur de fond de page (évite le chevauchement visuel)
•Badge de statut en bas à droite du cercle : vert (En ligne) / jaune (Absent) / gris (Hors ligne) — 14px
•Badge premium : étoile dorée ★ si abonné Premium — 18px, en haut à droite
•Sur hover / appui : icône apparaît au centre du cercle → clic ouvre modal d'édition
•Formats acceptés : JPG, PNG, WebP, GIF animé (premium uniquement) — max 2 Mo
•L'image est redimensionnée automatiquement à 400×400px en stockage
•Outil de crop circulaire intégré avec zoom et rotation

5.1.3 Zone d'Informations Principales (sous bannière)
•Nom complet (prénom + nom) — Police Playfair Display, 24px, gras
•@username — Police Inter, 16px, couleur secondaire, cliquable
•Titre professionnel / Discipline (ex: 'Chercheur en IA | Philosophe') — 16px italique
•Localisation (ville, pays) avec icône 📍 — optionnelle
•Site web personnel cliquable 🔗 — optionnel
•Date d'inscription (ex: 'Membre depuis Mars 2025') — petite police, discrète
•Compteurs : [Abonnés] [Abonnements] [Contributions] — cliquables → modal liste

5.1.4 Boutons d'Action du Profil
Pour le profil d'un autre utilisateur :
•Bouton principal : 'Suivre' (bleu) → change en 'Abonné ✓' (gris) après clic
•Bouton secondaire : 'Message' — ouvre la messagerie directe
•Menu 3 points (⋯) → : Signaler | Bloquer | Partager le profil | Copier le lien
Pour son propre profil :
•Bouton 'Modifier le profil' — ouvre le panneau d'édition complet
•Bouton 'Partager' — génère un lien ou QR code
•Bouton 'Aperçu' — voir son profil comme le voient les autres

5.2 Édition du Profil — Panneau Complet
Le panneau d'édition s'ouvre en modal (desktop) ou en page dédiée (mobile). Il contient les onglets suivants :
Onglet 1 — Informations Personnelles
•Prénom (obligatoire, max 50 car.)
•Nom (obligatoire, max 50 car.)
•@username (unique, 3-30 car., lettres/chiffres/tirets, modifiable 1 fois/30j)
•Date de naissance (privée, sert au calcul de l'âge)
•Genre (optionnel, libre — champ texte)
•Pronoms (optionnel — ex: il/lui, elle/la, iel)
•Langue principale (liste déroulante)
•Langues parlées (multi-sélection, 10 max)

Onglet 2 — Parcours & Expertise
•Titre professionnel (ex: 'Data Scientist | Philosophe') — max 80 car.
•Biographie courte (max 160 car.) — affichée en preview sur les résultats de recherche
•Biographie longue (max 1000 car.) — visible sur la page profil, avec formatage basique
•Domaines d'expertise (tags sélectionnables, max 5 : IA, Philosophie, Droit, etc.)
•Niveau d'études (Bac, Licence, Master, Doctorat, Autodidacte, etc.)
•Établissement(s) fréquenté(s) — champ texte avec autocomplétion
•Expériences professionnelles (liste : Poste | Entreprise | Période | Description)
•Publications / Travaux (liste : Titre | Lien | Année | Type)
•Compétences / Skills (tags libres, max 20)

Onglet 3 — Liens Sociaux & Web
•Site web personnel (URL)
•LinkedIn (URL)
•Twitter / X (URL ou @username)
•GitHub (URL ou @username)
•YouTube (URL)
•ResearchGate / Academia.edu (URL)
•Lien personnalisé 1 (libellé + URL)
•Lien personnalisé 2 (libellé + URL)

Onglet 4 — Confidentialité du Profil
•Qui peut voir mon profil : Tout le monde | Membres NEXUS | Mes abonnés | Moi seul
•Qui peut voir mes abonnements : Tout le monde | Mes abonnés | Moi seul
•Qui peut voir mon activité récente : Tout le monde | Mes abonnés | Moi seul
•Afficher/masquer le statut 'En ligne'
•Autoriser les messages directs de : Tout le monde | Mes abonnés | Personne
•Indexation par les moteurs de recherche : Oui / Non

Onglet 5 — Apparence du Profil
•Couleur d'accent personnelle (7 choix de palette, premium : couleur libre)
•Style de mise en page du profil : Classique | Grille | Magazine
•Police du nom : 3 choix (Playfair, Georgia, Inter)
•Thème de la page profil : Identique au site | Sombre fixe | Clair fixe


5.3 Onglets du Profil Public
Sur la page profil d'un utilisateur, le contenu est organisé en onglets horizontaux :
Onglet	Contenu
Publications	Tous les posts, articles, questions publiés par l'utilisateur
Médias	Grille de photos et vidéos partagées
Articles	Articles longs (type blog) écrits par l'utilisateur
Likes	Posts likés (optionnel : peut être masqué dans les paramètres)
Communautés	Groupes dont il est membre (public uniquement)
À propos	Biographie complète, parcours, compétences, liens


6. SYSTÈME DE PUBLICATIONS

6.1 Types de Publications
Type	Description	Limite
Post court	Texte court façon tweet intellectuel	500 caractères
Article long	Contenu long avec éditeur riche (headings, gras, listes, code)	50 000 caractères
Question	Post type Q&R, marqué [Question], reçoit des réponses structurées	300 caractères
Débat	Sujet de débat contradictoire avec positions Pour/Contre	200 caractères + arguments
Partage de lien	URL externe avec prévisualisation automatique (OG tags)	URL + 200 car. de commentaire
Photo(s)	1 à 10 photos avec légende	5 Mo par photo, JPG/PNG/WebP
Vidéo	Vidéo uploadée ou lien YouTube/Vimeo	500 Mo max ou URL
Document	PDF, DOCX partagé avec aperçu intégré (premium)	20 Mo
Sondage	Question + 2 à 5 options, durée personnalisable	7 jours max
Événement	Annonce d'un événement avec date, lieu, lien d'inscription	Formulaire dédié

6.2 Compositeur de Publication (Modal de Création)
Le compositeur s'ouvre via le bouton '+' central ou via 'Qu'avez-vous à partager aujourd'hui ?' en haut du feed.
Zone de saisie principale
•Éditeur de texte riche (WYSIWYG basique pour posts courts)
•Éditeur complet TipTap/Quill pour articles longs (H1, H2, Gras, Italique, Lien, Code, Liste, Citation, Image inline)
•Mention d'un utilisateur : taper @ → dropdown des abonnés + recherche
•Hashtag : taper # → dropdown des topics existants + créer nouveau
•Compteur de caractères dynamique en bas à droite

Barre d'outils inférieure du compositeur
•🖼️ Photo — Upload une ou plusieurs photos
•🎬 Vidéo — Upload ou lien
•🎵 Audio — Upload un fichier audio ou lien podcast
•📊 Sondage — Ajoute des options de vote
•🔗 Lien — Ajoute une URL avec prévisualisation
•📍 Lieu — Tag une localisation
•😊 Emoji — Sélecteur d'emoji intégré
•🏷️ Tags/Domaines — Classer dans une discipline
•👥 Audience — Tout le monde | Abonnés | Communauté | Privé
•📅 Planifier — Choisir date/heure de publication future (premium)

6.3 Feed Principal — Algorithme & Affichage
Types de feed
•Feed 'Pour vous' (algorithme) — contenu personnalisé selon intérêts, interactions
•Feed 'Abonnements' — uniquement les personnes suivies, ordre chronologique
•Feed 'Explorer' — tendances globales + contenu viral, non personnalisé

Apparence d'une carte de post dans le feed
•En-tête : Avatar (44px) + Nom + @username + Badge discipline + Temps relatif (il y a 2h) + Menu ⋯
•Menu ⋯ sur un post étranger : Signaler | Masquer | Ne plus voir ce type | Copier le lien | Partager
•Menu ⋯ sur son propre post : Modifier | Supprimer | Épingler sur profil | Stats | Archiver
•Corps : Texte (avec lire la suite si > 3 lignes) + médias
•Médias : Grille auto (1 image pleine largeur, 2 images côte à côte, 3 images layout L, 4+ grille 2×2+)
•Tags de discipline (cliquables : Philosophie, IA, Droit...) en bas du corps
•Barre d'actions (bas de carte) :
◦👍 Apprécier (clic → animation +1, long press → 6 réactions possibles)
◦💬 Commenter (affiche le compteur, clic → ouvre les commentaires)
◦🔄 Repartager (options : Repartager | Citer avec commentaire)
◦📤 Partager (Copier lien | Partager dans communauté | Via message | Externe)
◦🔖 Sauvegarder (ajoute à la collection privée)

6.4 Système de Réactions (6 types)
Réaction	Emoji	Signification
Apprécier	👍	J'aime ce contenu
Brillant	🧠	Contenu intellectuellement remarquable
Inspirant	✨	M'inspire et m'ouvre de nouvelles perspectives
Questionner	🤔	Je questionne, je veux en savoir plus
Soutenir	🤝	Je soutiens la démarche ou la personne
Challenger	⚔️	Je challenge respectueusement cette idée


7. SYSTÈME DE COMMENTAIRES

7.1 Structure des Commentaires
•Commentaires de premier niveau : directement sous le post
•Réponses imbriquées : 2 niveaux max (commentaire → réponse), pas de récursion infinie
•Tri des commentaires : Pertinents (défaut) | Récents | Les plus likés
•Chargement : 5 commentaires initiaux + bouton 'Voir les X commentaires'

7.2 Interface d'un Commentaire
•Avatar (32px) + Nom + @username + Temps + Badge expert si applicable
•Texte du commentaire (mentions @, hashtags #, liens cliquables)
•Actions sur commentaire : 👍 Liker | 💬 Répondre | ⋯ Plus (Signaler | Copier | Partager | Modifier (si propriétaire))
•Zone de saisie de réponse : apparaît inline sous le commentaire (pas de page séparée)
•Bouton 'X réponses' pour déplier les réponses imbriquées
•Mentions automatiques : quand on répond, '@username' est pré-rempli

7.3 Éditeur de Commentaire
•Champ texte multi-lignes, max 1000 caractères
•Support : mentions @, hashtags #, emojis 😊, liens
•Possibilité d'ajouter une image en réponse (1 image max, 2 Mo)
•Aperçu du commentaire avant envoi (bouton 'Aperçu')
•Raccourci clavier : Ctrl+Enter pour envoyer


8. MESSAGERIE PRIVÉE EN TEMPS RÉEL

8.1 Architecture de la Messagerie
•Protocole : WebSockets (Django Channels + Redis Channel Layer)
•Messages chiffrés en transit (HTTPS / WSS) et au repos (AES-256)
•Livraison garantie : file d'attente Redis pour messages hors-ligne
•Capacité : conversations individuelles + conversations de groupe (max 50 membres)

8.2 Interface Messagerie — Desktop
•Panneau gauche (280px) : liste des conversations triées par dernière activité
•Chaque entrée : Avatar | Nom | Extrait du dernier message | Temps | Badge non-lus
•Barre de recherche en haut du panneau pour chercher une conversation ou un contact
•Bouton 'Nouveau message' (icône crayon) — ouvre un modal de sélection de destinataire
•Zone centrale : la conversation active
•Panneau droit (optionnel) : infos du contact / détails de la conversation de groupe

8.3 Interface d'une Conversation
En-tête de conversation
•Avatar(s) + Nom + Statut en ligne (point vert/gris)
•Boutons : 📞 Appel audio | 📹 Appel vidéo | ℹ️ Info | ⋯ Menu
•Menu ⋯ → Voir le profil | Couper les notifications | Archiver | Bloquer | Supprimer

Zone des messages
•Messages alignés à droite (les miens, bulle colorée) et gauche (les autres, bulle neutre)
•Groupement : messages consécutifs du même émetteur regroupés visuellement
•Timestamp : affiché au survol de chaque message
•Indicateurs de lecture : ✓ Envoyé | ✓✓ Reçu | ✓✓ (bleu) Lu
•Réactions sur message : survol → 6 emojis réaction apparaissent

Types de messages supportés
•Texte (avec formatage minimal : gras *texte*, italique _texte_)
•Photos (aperçu inline, clic → plein écran)
•Vidéos (lecteur intégré)
•Fichiers (icône + nom + taille, téléchargeable)
•Messages vocaux (enregistrement push-to-talk, lecteur intégré avec barre de progression)
•GIFs (via intégration GIPHY)
•Localisation (carte miniature cliquable)
•Réponse à un message spécifique (quote + lien vers le message original)
•Messages éphémères (disparaissent après X heures — premium)

Barre de saisie inférieure
•Champ texte (expand en multi-lignes automatiquement)
•Icône 😊 Emoji | 📎 Fichier | 🖼️ Photo | 🎤 Audio (hold pour enregistrer) | 🎁 GIF
•Bouton Envoyer (📤) — actif dès qu'il y a du contenu | Raccourci Enter
•Indicateur 'X est en train d'écrire...' avec animation de points

8.4 Appels Audio & Vidéo (WebRTC)
•Technologie : WebRTC (peer-to-peer, STUN/TURN server pour NAT traversal)
•Appel audio individuel : bouton 📞 dans la messagerie
•Appel vidéo individuel : bouton 📹 — activer/désactiver caméra, micro, partage écran
•Appel de groupe : jusqu'à 8 participants simultanément
•Interface d'appel : plein écran avec vignettes des participants, boutons Couper Micro | Couper Vidéo | Partager Écran | Raccrocher
•Notification push si destinataire hors-ligne → peut rejoindre depuis notification


9. COMMUNAUTÉS (GROUPES THÉMATIQUES)

9.1 Types de Communautés
Type	Accès	Description
Publique	Tout le monde	Visible, rejoignable librement, contenu indexé
Restreinte	Demande d'adhésion	Visible mais contenu accessible aux membres seulement
Privée	Invitation uniquement	Non visible dans la recherche, sur invitation
Officielle	Vérifiée NEXUS	Organisations, universités, institutions — badge ✓

9.2 Page d'une Communauté
•Bannière (même fonctionnement que profil utilisateur)
•Avatar de la communauté (carré arrondi 80px, logo ou image)
•Nom de la communauté + Description courte
•Tags de discipline (Philosophie, IA, Droit...)
•Compteurs : Membres | Posts | En ligne maintenant
•Bouton 'Rejoindre' / 'Demander à rejoindre' / 'Inviter' (si membre)
•Bouton 'Notification' (🔔 Toutes | Importantes | Aucune)
•Bouton ⋯ → Signaler | Partager | Intégrer (embed)

Onglets de la communauté
•Feed : publications des membres dans la communauté
•Discussions : topics épinglés, discussions structurées
•Membres : liste avec rôles (Admin, Modérateur, Membre)
•Événements : lives et événements de la communauté
•À propos : règles, description longue, date de création, liens
•Administration (visible admins/mods uniquement) : Paramètres, Modération, Statistiques

9.3 Rôles & Permissions dans une Communauté
Rôle	Permissions
Créateur	Tout faire, supprimer la communauté, transférer la propriété
Administrateur	Gérer les modérateurs, paramètres, bannir des membres
Modérateur	Supprimer des posts, avertir des membres, approuver des demandes
Membre	Publier, commenter, réagir, inviter d'autres
Invité	Voir le contenu public uniquement (communautés restreintes)


10. LIVE, VIDÉOS & VIDÉOCONFÉRENCE

10.1 Live Streaming
•Technologie : HLS (HTTP Live Streaming) via serveur RTMP (ex: Mediasoup ou LiveKit)
•Lancer un live depuis le bouton '+ Publier' → 'Démarrer un live'
•Titrer le live, ajouter une description, choisir l'audience (Public | Communauté | Abonnés)
•Prévisualisation de la caméra avant de démarrer
•Interface du live en cours :
◦Vidéo du streamer en plein écran
◦Chat en temps réel sur le côté droit (défilant)
◦Compteur de spectateurs en direct (👁️ 1 248 spectateurs)
◦Réactions flottantes animées (emojis qui montent à l'écran)
◦Bouton 'Lever la main' pour les spectateurs → le streamer peut les inviter à parler
◦Bouton partage d'écran pour le streamer
◦Enregistrement automatique (disponible en replay après)
•Durée max d'un live : 4h (24h pour Premium)

10.2 Webinaire / Vidéoconférence de Groupe
•Jusqu'à 50 participants simultanés (100 pour Premium)
•Planification d'un événement vidéo : titre, description, date/heure, lien d'inscription
•Salle d'attente avant le début
•Fonctions modérateur : couper les micros, exclure des participants, gérer la parole
•Fonctions participants : lever la main, réactions, chat texte
•Tableau blanc collaboratif en option
•Enregistrement de la session (avec consentement des participants)

10.3 Lecteur Vidéo Intégré
•Lecture des vidéos uploadées et des replays directement dans le feed
•Autoplay muet au scroll (s'arrête quand la vidéo quitte le viewport)
•Contrôles : ▶️ Play/Pause | 🔊 Volume | ⏩ Vitesse (0.5x à 2x) | 🔠 Sous-titres | ⛶ Plein écran
•Génération automatique de sous-titres (IA — Whisper) pour les vidéos uploadées
•Chapitres vidéo (si timestamps fournis dans la description)


11. SYSTÈME DE NOTIFICATIONS

11.1 Types de Notifications
Catégorie	Déclencheur
Réaction	Quelqu'un a liké / réagi à votre post ou commentaire
Commentaire	Quelqu'un a commenté votre post
Réponse	Quelqu'un a répondu à votre commentaire
Mention	Quelqu'un vous a mentionné (@vous) dans un post ou commentaire
Abonné	Quelqu'un vous a suivi
Message	Nouveau message privé reçu
Communauté	Activité dans vos communautés (post, événement, invitation)
Live	Une personne suivie a démarré un live
Événement	Rappel d'un événement auquel vous êtes inscrit
Système	Mises à jour de compte, sécurité, newsletter

11.2 Canaux de Notification
•In-app : badge sur l'icône cloche, panneau dropdown ou page dédiée
•Email : résumé quotidien ou hebdomadaire (configurable)
•Push mobile : notifications système iOS/Android
•SMS : uniquement pour alertes de sécurité (2FA, connexion suspecte)

11.3 Paramètres de Notification (Granularité Fine)
L'utilisateur peut activer/désactiver indépendamment chaque type, pour chaque canal :
•Tableau de contrôle : Type × Canal (In-app / Email / Push) — case à cocher
•Mode 'Ne pas déranger' : plages horaires sans notifications push
•Notifications par communauté : niveau de verbosité par communauté


12. MOTEUR DE RECHERCHE

12.1 Recherche Rapide (Barre principale)
•Accessible depuis la sidebar (desktop) ou l'icône 🔍 (mobile)
•Recherche instantanée (résultats en temps réel dès la 2ème lettre)
•Catégories dans le dropdown : Personnes | Posts | Communautés | Tags | Emplois
•Historique des recherches récentes (effaçable)
•Suggestions de recherche populaires

12.2 Page de Résultats de Recherche
•Onglets : Tout | Personnes | Publications | Communautés | Tags | Emplois | Événements
•Filtres avancés (panneau latéral ou dropdown) :
◦Date : Aujourd'hui | Cette semaine | Ce mois | Cette année | Période personnalisée
◦Domaine : liste des disciplines
◦Type de contenu : Post | Article | Débat | Question | Sondage
◦Localisation (optionnel)
◦Langue
◦Tri : Pertinence | Date | Popularité | Activité


13. MODULE OPPORTUNITÉS & EMPLOI

13.1 Vision du Module
L'espace Opportunités est un LinkedIn simplifié intégré à NEXUS, centré sur les profils intellectuels : chercheurs, ingénieurs, consultants, professeurs, créateurs de contenu. L'objectif est de connecter des cerveaux avec des projets, des postes et des collaborations.
13.2 Types d'Offres
Type	Description
Emploi CDI/CDD	Offre d'emploi classique avec contrat
Stage / Alternance	Offres pour étudiants
Freelance / Mission	Missions ponctuelles rémunérées
Collaboration	Projets non-rémunérés : recherche, startup, open source
Bourse / Financement	Appels à candidatures pour bourses, grants, résidences
Mentorat	Un expert propose d'accompagner un junior
Appel à contributions	Cherche co-auteurs, relecteurs, experts à interviewer

13.3 Formulaire de Publication d'une Offre
•Type d'offre (liste ci-dessus)
•Titre du poste / de la mission
•Organisation / Entreprise (avec logo si disponible)
•Description complète (éditeur riche, max 5000 car.)
•Compétences requises (tags, max 10)
•Niveau d'études requis
•Localisation (avec option 'Télétravail complet / Hybride / Présentiel')
•Rémunération (optionnel, peut rester confidentielle)
•Date limite de candidature
•Lien de candidature externe OU formulaire intégré
•Nombre de postes disponibles

13.4 Page d'une Offre
•Toutes les informations de l'offre bien structurées
•Bouton 'Postuler' (ouvre le formulaire intégré ou redirige vers lien externe)
•Bouton 'Sauvegarder' (ajoute aux offres sauvegardées)
•Bouton 'Partager' (dans feed, communauté, message, lien externe)
•Offres similaires en bas de page
•Profil de l'employeur / de l'organisation

13.5 Espace 'Mes Candidatures'
•Tableau des candidatures : Offre | Entreprise | Date | Statut
•Statuts : Envoyée | Vue | En cours d'examen | Retenu | Refusé
•Alertes emploi : configurer des mots-clés pour recevoir des notifications


14. PARAMÈTRES GÉNÉRAUX DU COMPTE

Les paramètres sont accessibles via le menu de l'avatar (en bas de sidebar desktop ou dans le drawer mobile). La page Paramètres est organisée en sections navigables.
14.1 Compte
•Changer l'adresse email (confirmation par email)
•Changer le mot de passe (ancien mot de passe requis)
•Activer / désactiver la double authentification (2FA)
•Sessions actives : liste des appareils connectés avec géolocalisation approx. + bouton 'Déconnecter'
•Supprimer le compte (confirmation en 2 étapes, délai de grâce 30 jours)
•Télécharger mes données (export RGPD — JSON ou CSV de toutes les données)

14.2 Confidentialité
•Visibilité du profil (idem section 5.2 onglet 4)
•Blocages : liste des utilisateurs bloqués (déblocage possible)
•Masquages : liste des utilisateurs masqués (contenu caché sans les bloquer)
•Activité de lecture : désactiver le 'vu' sur les messages

14.3 Notifications
•Tableau granulaire complet (idem section 11.3)
•Email de résumé : fréquence (quotidien / hebdo / jamais)

14.4 Apparence
•Thème : Sombre | Clair | Automatique (selon système)
•Taille de police : Petite | Normale | Grande | Très grande
•Langue de l'interface : FR | EN | AR | ES | DE...
•Mode d'accessibilité : contraste élevé, réduction des animations

14.5 Abonnement & Facturation
•Statut actuel de l'abonnement
•Bouton upgrade vers Premium (si free)
•Historique des factures
•Méthodes de paiement enregistrées (géré via Stripe Customer Portal)
•Annulation de l'abonnement

14.6 Accessibilité
•Lecteur d'écran : ARIA labels sur tous les éléments interactifs
•Navigation clavier : Tab / Shift+Tab / Enter / Espace / Flèches
•Texte alternatif sur toutes les images (outil IA pour auto-génération)
•Sous-titres automatiques sur les vidéos
•Réduction des animations (prefers-reduced-motion respecté)


15. PLANS TARIFAIRES & ABONNEMENT PREMIUM

Fonctionnalité	Free	Premium	Organisation
Posts & articles	Illimité	Illimité	Illimité
Messagerie privée	20 conv./j	Illimité	Illimité
Communautés	Max 5	Max 30	Illimité
Upload vidéo	Max 50 Mo	Max 2 Go	Max 10 Go
Documents partagés	Non	Oui, 20 Mo	Oui, 100 Mo
Publication planifiée	Non	Oui	Oui
Statistiques avancées	Basiques	Complètes	Complètes + export
Avatar GIF animé	Non	Oui	Oui
Badge Premium ★	Non	Oui (or)	Oui (bleu)
Live — durée max	1h	24h	Sans limite
Vidéoconf. participants	Max 8	Max 50	Max 200
Couleur accent profil	7 choix	Couleur libre	Couleur libre + logo
Messages éphémères	Non	Oui	Oui
Priorité dans la recherche	Non	Légère	Haute
Prix	Gratuit	9,99€/mois	29,99€/mois


16. RESPONSIVE DESIGN — BREAKPOINTS

Breakpoint	Largeur	Layout	Navigation
Mobile S	< 375px	Colonne unique, polices réduites	Bottom bar 5 icônes
Mobile M	375–767px	Colonne unique	Bottom bar 5 icônes
Tablet P	768–1023px	Sidebar gauche réduite (72px) + contenu	Sidebar mini + Bottom bar
Tablet L / Desktop S	1024–1279px	Sidebar étendue (220px) + contenu	Sidebar complète
Desktop M	1280–1535px	Sidebar (260px) + contenu + sidebar droite (240px)	Sidebar complète
Desktop L	≥ 1536px	Sidebar (280px) + contenu max 860px + sidebar droite (280px)	Sidebar complète


17. SÉCURITÉ & MODÉRATION

17.1 Signalement de Contenu
•Bouton de signalement (🚩) disponible sur : posts, commentaires, profils, communautés
•Raisons prédéfinies : Harcèlement | Désinformation | Spam | Haine | Violence | Contenu adulte | Autre
•Confirmation de réception immédiate
•Traitement par les modérateurs dans les 24h

17.2 Système de Modération
•Panel d'administration dédié (URL /admin, accès restreint)
•File de modération : signalements classés par urgence
•Actions : Approuver (rien) | Avertir | Supprimer le contenu | Suspendre 7j | Bannir définitivement
•Historique des actions de modération par utilisateur
•IA de pré-modération : détection automatique du contenu haineux / spam (TensorFlow Text)

17.3 Conformité RGPD
•Consentement aux cookies granulaire (Nécessaires / Analytics / Marketing)
•Politique de confidentialité et CGU lisibles et accessibles
•Droit à l'effacement : suppression complète du compte et des données en < 30j
•Portabilité : export des données en JSON
•DPO (Data Protection Officer) désigné


18. ROADMAP DE DÉVELOPPEMENT

Phase	Durée	Livrables
Phase 0 — Setup	2 semaines	Environnement dev, Docker, CI/CD, base de données, auth JWT
Phase 1 — Core	6 semaines	Profils, posts, commentaires, réactions, feed, follow system
Phase 2 — Social	4 semaines	Messagerie temps réel, notifications, recherche, communautés
Phase 3 — Médias	4 semaines	Upload photo/vidéo, lecteur, live streaming basique
Phase 4 — Opportunités	3 semaines	Module emploi, candidatures, alertes
Phase 5 — Mobile	6 semaines	Application React Native iOS + Android
Phase 6 — Premium	3 semaines	Stripe, plans d'abonnement, fonctionnalités premium
Phase 7 — IA	4 semaines	Recommandations, sous-titres auto, pré-modération IA
Phase 8 — QA & Perf	3 semaines	Tests E2E, optimisation perf, accessibilité, sécurité audit
TOTAL	~35 semaines	~8-9 mois pour une V1 production complète


19. KPIs & MÉTRIQUES DE SUCCÈS

Métrique	Objectif 6 mois	Objectif 1 an
Utilisateurs inscrits	5 000	50 000
Utilisateurs actifs mensuels (MAU)	2 000	20 000
Posts publiés/jour	500	5 000
Taux de rétention J30	> 40%	> 55%
Taux de conversion Free → Premium	> 3%	> 8%
Temps moyen par session	> 8 minutes	> 15 minutes
Note App Store / Play Store	> 4.0	> 4.5
Temps de chargement (LCP)	< 2.5s	< 1.5s


NEXUS INTELLECTUEL — Cahier des Charges v1.0 — Confidentiel