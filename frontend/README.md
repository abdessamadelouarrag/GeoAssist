# Interface GeoAssist

React et React Router affichent deux espaces selon le rôle renvoyé par `GET /me`. Tailwind fournit les styles, Leaflet affiche les points géographiques et Axios appelle l’API.

## Développement local

Démarrer le backend, puis lancer ces commandes depuis le dossier `frontend` :

```sh
npm ci
npm run dev
```

Configurer `VITE_API` dans `frontend/.env` avec l’adresse de l’API, par exemple `http://localhost:8081/api` pour le backend accessible via Docker. Vite affiche l’URL du frontend dans le terminal. L’image Docker utilise `/api` via Nginx.

## Navigation

| Rôle | Pages |
| --- | --- |
| Client | Accueil, mes sites, mes signalements, détail et statistiques |
| Technicien | Accueil avec position et recherche sur carte, mes missions et détail |

Une mission affectée propose **Démarrer**, puis **Terminer** lorsqu’elle est en cours. Son journal reste accessible après clôture. Les deux participants peuvent ajouter une note avant la clôture.

Pour vérifier la compilation et le code, utiliser `npm run build` et `npm run lint`.
