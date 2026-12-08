## Comptes de demonstration

Depuis le dossier `backend`, avec `MONGODB_URI` configure dans `.env` :

```sh
npm run seed
```

| Role | Email | Mot de passe |
| --- | --- | --- |
| client | client@geoassist.test | Client123! |
| technicien | technicien@geoassist.test | Technicien123! |

Les mots de passe sont hashes avec bcrypt, comme dans l'inscription.
Relancer le seeder conserve les comptes existants et leurs mots de passe.
Ces comptes sont destines au developpement local.

## Deconnexion

Envoyer `POST /api/logout` avec le header `Authorization: Bearer <token>`.
La reponse est `200` avec `{ "message_success": "Deconnexion reussie." }`.
Supprimer ensuite le token du stockage du frontend.

Le token est revoque dans MongoDB et sera refuse par `verifyToken`, meme apres
un redemarrage du serveur. Les autres sessions du compte restent actives.
MongoDB supprime automatiquement les entrees de revocation apres expiration.
Toute route privee doit utiliser le middleware `verifyToken`.

`npm test` verifie la deconnexion des deux roles, les tokens invalides,
la persistance et le maintien des autres sessions. MongoDB doit etre accessible
via `MONGODB_URI` (ou en local par defaut). Le test utilise une base temporaire
distincte et la supprime a la fin.
