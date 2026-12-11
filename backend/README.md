## Donnees de demonstration

Toutes les donnees sont dans `src/seeders/seeder.js` : 2 clients,
2 techniciens, 3 secteurs (dont 1 inactif), 6 sites geolocalises et
10 interventions avec des statuts varies.

Depuis le dossier `backend`, avec `MONGODB_URI` configure dans `.env` :

```sh
npm run seed
```

| Role | Email | Mot de passe |
| --- | --- | --- |
| client | client@geoassist.test | Client123! |
| technicien | technicien@geoassist.test | Technicien123! |
| client | client2@geoassist.test | Client123! |
| technicien | technicien2@geoassist.test | Technicien123! |

Les mots de passe sont hashes avec bcrypt, comme dans l'inscription.
Relancer le seeder conserve les comptes existants et leurs mots de passe.
Les secteurs sont retrouves par code et les sites par nom : relancer le seed
ne cree pas de doublons et conserve leurs modifications.
Le seed complete les references client et secteur des anciens sites de demo
si elles sont absentes. Les interventions existantes sont conservees.
Ces comptes sont destines au developpement local.

## Modeles

- `User` : identite, e-mail normalise unique, role, disponibilite et derniere position.
- `Sector` : code normalise unique, libelle et activation.
- `Site` : client proprietaire, secteur et position GeoJSON.
- `Intervention` : client, site, secteur, copie de la position du site, technicien,
  statut, dates de traitement, historique et notes.

Les statuts sont `a_prendre_en_charge`, `affectee`, `en_cours` et `terminee`.
`Intervention.location` possede un index `2dsphere`. Un index unique partiel
limite chaque technicien a une intervention affectee ou en cours.
Les notes contiennent de 1 a 1000 caracteres, un auteur et une date.

Le serveur et le seed attendent la creation des index avec `initModels()`.
Les sauvegardes de documents (`create` / `save`) valident la chronologie,
le parcours des statuts dans l'historique et les dates de traitement.
Une position de technicien enregistree par `save` met a jour son horodatage.
Un client ne peut pas declarer de disponibilite ou de position de technicien.
Le mot de passe reste accessible pour bcrypt mais est exclu de `toJSON()`.

La création copie la position du site dans l'intervention au format GeoJSON
`{ "type": "Point", "coordinates": [longitude, latitude] }`. Après un premier
signalement, le site conserve son secteur et sa position.

## Recherche et traitement

Toutes les routes ci-dessous utilisent le préfixe `/api` et un Bearer token.

| Méthode et route | Fonction |
| --- | --- |
| GET `/interventions/nearby?radiusKm=25` | Cinq interventions libres au plus, de la plus proche à la plus éloignée. |
| PATCH `/interventions/:id/prendre-en-charge?radiusKm=25` | Affecter la mission au technicien connecté dans le rayon choisi. |
| GET `/interventions` | Missions affectées au technicien ou signalements du client connecté. |
| GET `/interventions/:id?view=detail` | Site, secteur, participants, journal et notes. |
| PATCH `/interventions/:id/statut` | Envoyer `{"status":"en_cours"}` pour démarrer ou `{"status":"terminee"}` pour clôturer. |
| POST `/interventions/:id/notes` | Ajouter `{"text":"Intervention sur place"}` avant clôture. |

`$geoNear` utilise l’index `2dsphere` et la position du technicien pour filtrer les
missions libres dans le rayon demandé. Le rayon est converti en mètres et la
distance renvoyée en kilomètres. Après la limite de cinq, deux jointures
ajoutent le site et le secteur. Le résultat contient les points à afficher.

Chaque transition filtre par technicien et statut attendu. MongoDB écrit le
statut, sa date et l’événement du journal dans la même opération. Une répétition
ou une clôture prématurée renvoie 409. Une fois clôturée, la mission sort de
l’index des missions actives. Le technicien conserve son choix de disponibilité.

Pour les statistiques, `GET /statistiques/secteurs?from=2026-01-01&to=2026-12-31`
filtre le client et la période de création (jours UTC inclus). Le regroupement
par secteur compte les interventions et les clôtures et calcule le délai moyen
entre création et clôture en minutes sur les seules missions terminées. La
moyenne vaut `null` pour un secteur sans clôture.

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

Les tests des modeles verifient aussi les references, la normalisation unique,
les points GeoJSON, les notes, les recherches de proximite et la limite d'une
intervention active par technicien. Ils utilisent egalement une base temporaire.
