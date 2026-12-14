# Meow Speech V2

Nouvelle base de l’application, avec une API AdonisJS indépendante et un client React/TypeScript autonome. Les deux applications sont rangées dans un même monorepo officiel AdonisJS API monorepo; elles peuvent être développées et déployées indépendamment. Le client ne dépend pas d’Inertia et pourra être emballé par Capacitor.

## Démarrage local

Prérequis : Node.js 24+ et npm 11+.

```sh
npm install
npm run dev
```

- API : `http://localhost:3333/api/v1`
- Client React : `http://localhost:5173`
- SQLite : `apps/backend/tmp/db.sqlite3`

Le kit initialise SQLite et les migrations. Pour changer l’URL de l’API côté client, copier `apps/frontend/.env.example` vers `apps/frontend/.env` et modifier `VITE_API_URL`.

## Authentification incluse

L’API utilise les access tokens opaques d’AdonisJS et expose :

| Méthode | Route              | Résultat                                                    |
| ------- | ------------------ | ----------------------------------------------------------- |
| `POST`  | `/auth/signup`     | Crée un compte et renvoie son access token                  |
| `POST`  | `/auth/login`      | Vérifie les identifiants et renvoie un access token         |
| `GET`   | `/account/profile` | Renvoie le profil authentifié                               |
| `POST`  | `/account/logout`  | Révoque le token utilisé pour cette requête                 |
| `GET`   | `/units`           | Renvoie les 15 unités, la progression et leur statut actif |

Les endpoints authentifiés attendent `Authorization: Bearer <token>`. Les mots de passe sont hachés par AdonisJS; le token émis est stocké sous forme hachée en base côté serveur.

## Parcours et progression

La carte présente **15 niveaux d’apprentissage**, issus des 15 unités de vocabulaire.
Un clic lance directement une session : il n’y a plus de sous-page de niveaux.
Chaque session terminée ajoute une étape ; **3 sessions** débloquent le niveau suivant.
Chaque niveau comprend **3 maîtrises de 5 étapes**, soit 15 étapes au maximum.
Après ce maximum, les révisions restent disponibles et continuent de mettre à jour
le vocabulaire, sans augmenter la progression visible.

La route produit est `/levels/:unitId/session`. Les anciennes routes `/units/:unitId`
et `/units/:unitId/levels/:levelNumber` redirigent vers cette session directe.
L’API conserve ses noms historiques pour compatibilité. La progression récupère le
maximum de `levels_completed` et `completed_rounds`, plafonné à 15 : l’historique
existant est conservé sans migration destructive. Une session déjà validée ne peut
pas être comptée deux fois.

Le client contient un écran d’inscription/connexion et un écran de session minimal. Le repository HTTP gère les appels; `useAuth` relie les opérations au cache TanStack Query; les composants restent dans `components/`.

## Organisation

```text
apps/backend/                 API AdonisJS, Lucid, SQLite, access tokens
apps/frontend/src/
  domain/                      types côté client
  infrastructure/http/         API client et adaptateur de token
  infrastructure/repositories/ opérations d’auth via HTTP
  application/                 hook React Query d’authentification
  components/                  écrans React
  ui/                          composition de l’application et styles
```

Le frontend et l’API sont deux **workspaces indépendants** du même dépôt Git : une seule base de changements coordonnée, tout en gardant deux applications livrables séparément. Deux dépôts Git séparés ne sont pas nécessaires pour Capacitor; on pourra les créer plus tard si l’organisation des équipes, les permissions ou les cycles de publication l’exigent.

## Préparer le déploiement et Capacitor

- En développement, l’API autorise les origines nécessaires au client local. En production, définir `CORS_ORIGINS` comme une liste explicite séparée par des virgules dans l’environnement du backend. Y ajouter les origines web et celles utilisées par les WebViews Capacitor effectivement ciblées.
- `apps/frontend/src/infrastructure/http/token_store.ts` utilise `localStorage` pour rendre la base web immédiatement fonctionnelle. Avant une publication native, remplacer cet adaptateur par un stockage sécurisé natif et vérifier les origines CORS Capacitor de chaque plateforme.
- Pour le développement sur un appareil ou un émulateur, définir `VITE_API_URL` avec une adresse de l’API joignable depuis cet appareil (pas `localhost` si l’API tourne sur l’ordinateur).
- Le plugin Capacitor, les projets iOS/Android et la publication App Store / Play Store ne sont pas inclus : cette base reste centrée sur React, l’API et l’authentification.

## Vérifications

```sh
npm run typecheck
npm run build -w frontend
npm run build -w backend
```

### Administration des élèves

Après la migration, donnez l’accès à **un compte existant** en exécutant
`node ace admin:grant 'adresse-exacte@example.com'` depuis `apps/backend` (ou depuis le build
du backend déployé), avec la configuration de la base voulue. Cette commande ne crée pas de compte
et ne change pas son mot de passe. Le lien **Administration** est ensuite visible dans **Paramètres**.

Le plafond correspond au numéro affiché sur la carte, pas au numéro d’une série
d’entraînement à l’intérieur d’un niveau. **Sans limite** conserve les règles de
progression habituelles et s’applique par défaut. Abaisser le plafond ne supprime
pas les acquis. Les sessions existantes restent visibles si elles ont été conservées par les migrations
précédentes ; leurs résultats détaillés et les dernières connexions ne peuvent pas être reconstruits.
La suppression d’un compte élève efface aussi les jetons, les réglages, les sessions et la progression.
L’inscription publique existante reste inchangée.
