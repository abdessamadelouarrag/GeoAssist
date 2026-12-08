# GeoAssist

Application React / Express avec MongoDB.

## Lancer avec Docker

Docker Desktop doit etre lance avec les conteneurs Linux.
Executer les commandes depuis la racine du projet.

Pour une nouvelle installation, copier `.env.example` vers `.env` :

```powershell
Copy-Item .env.example .env
```

Choisir une valeur personnelle pour `JWT_TOKEN` dans ce fichier.
Si `.env` existe deja, conserver sa configuration.

```sh
docker compose up --build -d --wait
```

Ouvrir http://localhost:8081/login.
Le frontend est servi par Nginx, qui transmet `/api` au backend.
MongoDB et le backend communiquent sur le reseau Docker.
La configuration Docker utilise le `.env` a la racine ; les `.env` du frontend
et du backend restent reserves au lancement sans Docker.

## Comptes de demonstration

Apres le premier demarrage, creer les deux comptes :

```sh
docker compose exec backend npm run seed
```

| Role | Email | Mot de passe |
| --- | --- | --- |
| Client | client@geoassist.test | Client123! |
| Technicien | technicien@geoassist.test | Technicien123! |

Le seeder conserve les comptes existants. La base Docker est independante
de votre base MongoDB locale.

## Commandes utiles

```sh
docker compose ps
docker compose logs -f
docker compose exec backend npm test
docker compose down
```

Les donnees MongoDB sont conservees dans le volume `mongodb_data`, meme apres
`docker compose down`.
Apres une modification du code, relancer `docker compose up --build -d --wait`.
Pour utiliser un autre port, modifier `FRONTEND_PORT` dans le `.env` a la racine
puis relancer cette commande.

L'API peut etre verifiee sur http://localhost:8081/api/health.
