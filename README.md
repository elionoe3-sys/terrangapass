# Teranga Pass — prototype de démonstration

**La plateforme numérique du parcours touristique en Afrique de l'Ouest.**
Prototype centré sur le corridor **Sénégal ↔ Gambie** : formalités, frontières,
transport, hébergement, restaurants/bars, activités, prix transparents et
informations en temps réel.

---

## 1. Prérequis

- **Node.js** 20+ et npm
- **PostgreSQL** installé et lancé **localement** sur votre machine
  (aucun service cloud requis — le projet n'utilise pas le SDK Supabase,
  seulement Postgres brut via `pg` + Drizzle ORM)

Rien d'autre n'est nécessaire pour faire tourner l'application : une fois
`npm install` exécuté, **tout fonctionne sans connexion Internet**, à une
exception près (voir §5 "Limite connue — images").

---

## 2. Créer la base de données locale

```bash
# Exemple avec psql (adaptez selon votre installation locale)
createdb app_db
# ou :
psql -U postgres -c "CREATE DATABASE app_db;"
```

Par défaut, le projet attend Postgres sur `127.0.0.1:5432`, utilisateur
`postgres`, mot de passe `postgres`, base `app_db` (voir `drizzle.config.json`
et `.env.example`). Adaptez si votre installation locale diffère.

---

## 3. Configuration

```bash
cp .env.example .env
```

Ajustez `DATABASE_URL` dans `.env` si votre Postgres local a des identifiants
différents.

---

## 4. Installation, schéma et données

```bash
npm install

# Crée les tables dans votre Postgres local à partir du schéma Drizzle
npm run db:push

# Peuple la base avec les données du corridor Sénégal ↔ Gambie
# (formalités, frontières, transport, hébergements, restaurants/bars,
# activités, prix, alertes — voir §6)
npm run db:seed

# (les deux commandes ci-dessus peuvent aussi être lancées ensemble :)
# npm run db:setup

npm run dev
```

L'application est alors disponible sur **http://localhost:3000**.

---

## 5. Images de la démo (16 fichiers à déposer)

Les visuels d'illustration (hôtels, plages, marchés…) ne sont **plus**
hébergés en ligne : le code référence désormais des fichiers locaux dans
`public/images/`. Ce dossier est vide par défaut — la démo affichera des
images cassées tant que vous n'y aurez pas déposé vos photos.

**Marche à suivre :**

1. Ouvrez `public/images/README.txt` — il liste les **16 noms de fichiers
   exacts** attendus (ex. `coast.jpg`, `beach.jpg`, `resort.jpg`…) avec le
   sujet suggéré pour chacun.
2. Déposez 16 photos de votre choix dans `public/images/` en les renommant
   exactement comme indiqué. N'importe quelle photo convient : seul le nom
   du fichier compte pour que l'application la retrouve automatiquement.
3. Relancez `npm run db:seed` puis rechargez la page.

Aucune modification de code n'est nécessaire : une fois les fichiers
déposés au bon endroit, tout est automatique — et l'application fonctionne
alors **entièrement hors-ligne**, images comprises.

---

## 6. Comptes de démonstration

Tous les comptes ci-dessous utilisent le mot de passe **`demo1234`**.

| Rôle              | Email                          |
|-------------------|---------------------------------|
| Super admin       | superadmin@terangapass.sn       |
| Admin tourisme    | tourisme@terangapass.sn         |
| Admin frontière   | frontiere@terangapass.sn        |
| Admin transport   | transport@terangapass.sn        |
| Prestataire (SN)  | hotel@terangapass.sn            |
| Prestataire (GM)  | guide@terangapass.sn            |

Connexion sur `/admin`.

---

## 7. Origine des données

Les données du corridor Sénégal ↔ Gambie (formalités, points de passage,
transport, hébergements, restaurants/bars, activités, prix) proviennent de
sources publiques consultées en août 2026 (sites officiels, guides de
voyage spécialisés, plateformes de réservation). Chaque fiche indique sa
source dans l'interface. Ces informations restent **indicatives** : elles ne
remplacent pas une vérification officielle avant un déplacement réel — voir
la mention `DEMO_NOTICE` dans `src/lib/config.ts`, affichée dans l'app.

---

## 8. Scénario de démonstration (~5 min)

1. Page d'accueil → "Préparer mon voyage"
2. Sélectionner une nationalité (ex. France) → Sénégal → Gambie
3. Consulter le parcours généré : Formalités, Frontières, Transport,
   Hébergement, Activités
4. Ouvrir **Formalités** : voir le détail sourcé (visa, durée autorisée,
   documents)
5. Ouvrir **Frontières** : Karang / Amdallai / Farafenni
6. Ouvrir **Transport** : sept-place Dakar→Karang, ferry Banjul–Barra, etc.
7. Ouvrir **Explorer** : restaurants/bars de la Senegambia Strip, activités,
   artisanat
8. Ouvrir **Alertes**
9. Se connecter sur `/admin` (ex. `frontiere@terangapass.sn`) et modifier une
   alerte ou un point de passage
10. Revenir côté voyageur : la modification apparaît immédiatement

---

## 9. Stack technique

- Next.js 16 / React 19 / TypeScript
- PostgreSQL + Drizzle ORM (aucune IA, aucune dépendance externe au runtime)
- Tailwind CSS 4
- Authentification par session signée (cookie httpOnly, HMAC)
