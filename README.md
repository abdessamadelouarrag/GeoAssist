# GeoAssist

Application React / Express avec MongoDB.

## Parcours de démonstration

1. Le client ouvre **Mes sites**, choisit un site et signale une panne.
2. Le technicien enregistre sa position sur la carte et active sa disponibilité. Avec un compte libre, il cherche dans un rayon de 0,1 à 50 km et prend une intervention.
3. Dans **Mes missions**, il ouvre le détail, démarre la mission, ajoute une note et la termine. Le journal conserve les acteurs et les dates après fermeture ou rechargement de la page.
4. Le client retrouve le statut et le journal dans **Mes signalements**, puis consulte les statistiques de son secteur.

Les [diagrammes UML](docs/uml.md) décrivent les relations et les parcours. La [maquette modifiable](docs/geoassist-maquette.svg) regroupe les six vues principales. Pour la modifier dans Figma Design, glisser le SVG sur le canevas.

## Déployer sur DockHosting

Utiliser la racine du dépôt comme dossier de l’application Node.js (Node 24).
Lier MongoDB pour fournir `MONGODB_URI` et définir un secret `JWT_TOKEN`
dans les variables du projet. Ne pas enregistrer ces valeurs dans Git.

| Réglage | Valeur |
| --- | --- |
| Installation | `npm ci` |
| Compilation | `npm run build` |
| Démarrage | `npm start` |
| Port | Automatique (`PORT`) |
| Vérification HTTP | `/api/health` |

Express sert le frontend compilé et l’API sur la même adresse. Ouvrir
`/login` pour se connecter. Laisser `VITE_API` vide pour utiliser `/api`.
Après la compilation, `npm test` vérifie aussi les liens directs React.

Le démarrage ne crée aucun compte de démonstration. Réserver les données
de démonstration à une base de test, car les mots de passe sont publics.

## Lancer avec Docker

Docker Desktop doit etre lance avec les conteneurs Linux.
Executer les commandes depuis la racine du projet.

Pour une nouvelle installation, copier `.env.example` vers `.env` :

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
```

Configurer `MONGODB_URI` et `JWT_TOKEN` dans `backend/.env`.
Le `.env` a la racine contient le port du frontend (`FRONTEND_PORT`).
Si ces fichiers existent deja, conserver leur configuration.
Le serveur MongoDB indique par `MONGODB_URI` doit etre lance.

```sh
docker compose up --build -d --wait
```

Ouvrir http://localhost:8081/login.
Le frontend est servi par Nginx, qui transmet `/api` au backend.
Le backend Docker lit `backend/.env` et utilise la meme base MongoDB que le
backend lance sans Docker. Pour une URI locale (`127.0.0.1`, `localhost` ou `::1`),
le backend utilise `host.docker.internal` depuis Docker pour atteindre MongoDB
sur l'ordinateur. Le fichier `.env` ne change pas.
Une URI distante (par exemple Atlas) est utilisee telle quelle.

## Comptes de demonstration

Apres le premier demarrage, remplir la base avec les donnees de demonstration.
Elles sont regroupees dans `backend/src/seeders/seeder.js` : 4 utilisateurs,
3 secteurs, 6 sites et 10 interventions avec historique.

```sh
docker compose exec backend npm run seed
```

| Role | Email | Mot de passe |
| --- | --- | --- |
| Client | client@geoassist.test | Client123! |
| Technicien | technicien@geoassist.test | Technicien123! |
| Client | client2@geoassist.test | Client123! |
| Technicien | technicien2@geoassist.test | Technicien123! |

Le seeder conserve les comptes existants et remplit la base configuree dans
`backend/.env`.

## Commandes utiles

```sh
docker compose ps
docker compose logs -f
docker compose exec backend npm test
docker compose down
```

Apres une modification du code, relancer `docker compose up --build -d --wait`.
Apres une modification de `backend/.env`, relancer `docker compose up -d --wait backend`.
Pour utiliser un autre port, modifier `FRONTEND_PORT` dans le `.env` a la racine
puis relancer cette commande.

L'API peut etre verifiee sur http://localhost:8081/api/health.

## Ancienne base MongoDB Docker

Le service MongoDB Docker reste disponible via le profil `docker-db`, avec ses
donnees dans le volume `mongodb_data`. Il n'est pas demarre par defaut.
Pour reutiliser cette base, configurer
`MONGODB_URI=mongodb://mongodb:27017/geoassist` dans `backend/.env`, puis lancer
`docker compose --profile docker-db up --build -d --wait`.
Changer l'URI ne deplace pas les donnees entre les bases.
