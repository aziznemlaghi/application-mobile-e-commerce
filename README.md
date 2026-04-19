# SocialShop 🛍️

Application mobile e-commerce avec interface style réseaux sociaux, construite avec React Native (Expo), Node.js/Express et PostgreSQL.

---

## Stack technique

| Couche     | Technologies                                     |
|------------|--------------------------------------------------|
| Backend    | Node.js, Express, PostgreSQL, JWT, Stripe        |
| Mobile     | React Native (Expo), React Navigation, Axios     |
| Paiement   | Stripe (PaymentSheet)                            |
| Notif push | Expo Notifications + expo-server-sdk             |

---

## Structure du projet

```
SocialShop/
├── backend/
│   ├── middleware/auth.js       # Vérification JWT
│   ├── routes/
│   │   ├── auth.js              # Inscription / connexion
│   │   ├── products.js          # Liste produits
│   │   ├── cart.js              # Panier (CRUD)
│   │   └── orders.js            # Commandes + Stripe + push
│   ├── db.js                    # Pool PostgreSQL
│   ├── server.js                # Point d'entrée Express
│   ├── migration.sql            # Création des tables + données démo
│   ├── .env.example             # Variables d'environnement
│   └── tests/auth.test.js       # Tests Jest/Supertest
│
└── mobile/
    ├── src/
    │   ├── config/api.js        # Instance Axios + intercepteur JWT
    │   ├── context/
    │   │   ├── AuthContext.js   # Gestion session utilisateur
    │   │   └── CartContext.js   # État panier partagé
    │   ├── screens/
    │   │   ├── LoginScreen.js
    │   │   ├── RegisterScreen.js
    │   │   ├── HomeScreen.js    # Feed style Instagram
    │   │   ├── ProductDetailScreen.js
    │   │   ├── CartScreen.js
    │   │   ├── PaymentScreen.js # Stripe PaymentSheet
    │   │   └── ProfileScreen.js # Historique commandes
    │   ├── utils/notifications.js  # Enregistrement token push
    │   └── __tests__/
    ├── App.js                   # Navigation + Providers
    ├── app.json                 # Config Expo
    └── babel.config.js
```

---

## Installation et démarrage

### 1. Prérequis

- Node.js v16+
- PostgreSQL installé et démarré
- Compte [Stripe](https://stripe.com) (clés de test gratuites)
- [Expo Go](https://expo.dev/client) sur votre smartphone

```bash
npm install -g expo-cli
```

---

### 2. Backend

```bash
cd backend

# Installer les dépendances
npm install

# Copier et remplir le fichier d'environnement
cp .env.example .env
# → Éditez .env avec vos valeurs (DB, JWT_SECRET, clés Stripe)

# Créer la base de données PostgreSQL
psql -U postgres -c "CREATE DATABASE socialshop;"

# Exécuter la migration (tables + données de démo)
psql -U postgres -d socialshop -f migration.sql

# Démarrer en mode développement
npm run dev
```

Le serveur écoute sur http://localhost:5000

#### Vérifier l'état du serveur
```
GET http://localhost:5000/health
```

---

### 3. Mobile (Expo)

```bash
cd mobile

# Installer les dépendances
npm install

# ⚠️ Adapter l'adresse IP dans src/config/api.js :
#   Émulateur Android  → 10.0.2.2
#   Émulateur iOS      → localhost
#   Appareil physique  → IP locale de votre machine (ex: 192.168.1.x)

# ⚠️ Renseigner votre clé Stripe publishable dans App.js :
#   const STRIPE_PUBLISHABLE_KEY = 'pk_test_...'

# Démarrer Expo
npx expo start
```

Scanner le QR code avec l'application **Expo Go** sur votre téléphone.

---

### 4. Tests

#### Backend
```bash
cd backend
npm test
```

#### Mobile
```bash
cd mobile
npm test
```

---

## Variables d'environnement (backend)

| Variable              | Description                          |
|-----------------------|--------------------------------------|
| `DB_USER`             | Utilisateur PostgreSQL               |
| `DB_PASSWORD`         | Mot de passe PostgreSQL              |
| `DB_HOST`             | Hôte PostgreSQL (localhost)          |
| `DB_PORT`             | Port PostgreSQL (5432)               |
| `DB_DATABASE`         | Nom de la base (socialshop)          |
| `JWT_SECRET`          | Secret pour signer les tokens JWT    |
| `STRIPE_SECRET_KEY`   | Clé secrète Stripe (`sk_test_...`)   |
| `STRIPE_WEBHOOK_SECRET` | Secret webhook Stripe (`whsec_...`) |
| `PORT`                | Port du serveur (5000)               |

---

## Fonctionnalités implémentées

- ✅ Inscription / connexion avec JWT (expiration 7 jours)
- ✅ Feed produits style Instagram avec like, commentaire, partage
- ✅ Recherche de produits
- ✅ Détail produit avec sélecteur de quantité
- ✅ Panier partagé via Context (CRUD complet)
- ✅ Paiement Stripe PaymentSheet
- ✅ Historique des commandes
- ✅ Notifications push Expo après paiement
- ✅ Validation des entrées côté backend
- ✅ Limitation de débit (rate limiting)
- ✅ Mots de passe hashés avec bcrypt
- ✅ Requêtes SQL paramétrées (anti-injection)

---

## Cartes de test Stripe

| Scénario       | Numéro                | CVV   | Date  |
|----------------|------------------------|-------|-------|
| Succès         | 4242 4242 4242 4242    | 123   | 12/26 |
| Refus          | 4000 0000 0000 0002    | 123   | 12/26 |
| Auth requise   | 4000 0025 0000 3155    | 123   | 12/26 |

---

## Déploiement

### Backend
- **Railway** / **Render** / **Heroku** avec PostgreSQL addon
- Pensez à définir les variables d'environnement sur la plateforme
- Configurer le webhook Stripe avec l'URL publique du serveur

### Mobile
```bash
# Build Android APK
eas build --platform android

# Build iOS IPA
eas build --platform ios
```

---

## Ressources

- [Documentation Expo](https://docs.expo.dev/)
- [Stripe React Native](https://stripe.com/docs/payments/accept-a-payment?platform=react-native)
- [React Navigation](https://reactnavigation.org/)
- [PostgreSQL](https://www.postgresql.org/docs/)
