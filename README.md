# Projet M201 — Réplication et partitionnement MongoDB

Plateforme de commerce en ligne : jeu de réplicas MongoDB à 3 membres (Docker), simulation de panne et d'élection, étude écrite du partitionnement.

> **État du dossier.** Les scripts, guides, textes et schémas sont fournis. **Tous les résultats expérimentaux** (primary, heures, durée d'élection, messages d'erreur, captures) sont des placeholders `[À REMPLIR]` / `[CAPTURE À INSÉRER]` : ils doivent venir de **votre propre exécution**.
> Les fichiers de configuration et les scripts ont fait l'objet d'une vérification de syntaxe (YAML et JavaScript), mais **n'ont pas été exécutés sur un vrai MongoDB** par l'auteur du dossier : faites un premier essai à blanc avant la vraie prise de captures.

## Contenu
```
Projet_MongoDB/
├── README.md · team-work.md · final-checklist.md
├── docker/        docker-compose.yml, Dockerfile, scripts/*.js
├── simulation/    guide pas à pas (15 étapes)
├── data/          orders.json (12 commandes)
├── schemas/ · diagrams/   schémas réplication et sharding
├── presentation/  plan, slides, script oral, questions du prof
├── rapport/       rapport.md, captures-a-prendre.md, donnees-election.md
└── sources/       sources.md
```

## Prérequis
- Docker Desktop (Windows/macOS) ou Docker Engine + Compose v2 (Linux). Environ 2 Go de RAM libres.
- Ports **27017, 27018, 27019** libres sur la machine.
- Un terminal : Bash/Git Bash/WSL, ou PowerShell.

```bash
docker --version
docker compose version
```

## Installation
Aucune installation en dehors de Docker. Placez-vous dans le dossier `docker/` :
```bash
cd Projet_MongoDB/docker
```

## Lancement
```bash
docker compose up -d --build
docker compose ps
```
Attendre que les trois conteneurs soient `healthy` (environ 10-30 s).

## Initialisation
```bash
docker exec mongo1 mongosh --quiet --file /scripts/init-replica-set.js
docker exec mongo1 mongosh --quiet --file /scripts/check-status.js
```

## Tests
Définir l'URI du replica set (utilisée pour se connecter automatiquement au primary) :
```bash
# Bash
RS="mongodb://mongo1:27017,mongo2:27017,mongo3:27017/?replicaSet=rs0"
# PowerShell
$RS="mongodb://mongo1:27017,mongo2:27017,mongo3:27017/?replicaSet=rs0"
```
Insertion, réplication, écriture refusée (remplacer `mongo2` par un conteneur qui est SECONDARY) :
```bash
docker exec mongo1 mongosh "$RS" --quiet --file /scripts/insert-data.js      # PowerShell : $RS sans guillemets
docker exec mongo2 mongosh --quiet --file /scripts/check-replication.js
docker exec mongo2 mongosh --quiet --file /scripts/test-write-secondary.js
```

## Arrêt du primary et élection
1. Terminal B (sur un membre qui reste en vie) : `docker exec mongo2 mongosh --quiet --file /scripts/watch-election.js`
2. Terminal A (remplacer `mongoX` par le primary) :
   ```bash
   date -u +%T.%3N ; docker stop mongoX ; date -u +%T.%3N
   ```
   PowerShell : `(Get-Date).ToUniversalTime().ToString("HH:mm:ss.fff"); docker stop mongoX; (Get-Date).ToUniversalTime().ToString("HH:mm:ss.fff")`
3. Observer le terminal B, puis `docker exec mongo2 mongosh --quiet --file /scripts/check-status.js`.

Détails et captures : `simulation/05_test_election.md`.

## Redémarrage
```bash
docker start mongoX
docker exec mongo2 mongosh --quiet --file /scripts/check-status.js
```

## Deux membres indisponibles
Voir `simulation/07_test_deux_noeuds.md` (`docker stop mongoA mongoB`, puis `test-write-secondary.js` sur le survivant).

## Nettoyage
```bash
docker compose down        # arrête et supprime les conteneurs (données conservées dans les volumes)
docker compose down -v     # supprime AUSSI les volumes : repartir de zéro
```

## Dépannage
| Symptôme | Piste |
|---|---|
| `port is already allocated` | Un autre MongoDB utilise 27017 : l'arrêter ou changer le port hôte dans `docker-compose.yml` |
| `NotYetInitialized` | Lancer `init-replica-set.js` |
| `rs.initiate` dit « already initialized » | Normal si déjà fait ; sinon repartir de zéro avec `docker compose down -v` |
| Pas de primary après l'initialisation | Attendre 10-20 s, relancer `check-status.js` |
| Erreur « not primary » sur une lecture | Utiliser `check-replication.js` (qui active la lecture sur secondaire) |
| Les scripts ne s'exécutent pas | Vérifier que le chemin `/scripts` est monté : `docker exec mongo1 ls /scripts` |
| Conteneur arrêté qui redémarre tout seul | `restart: "no"` est défini dans le compose : ne pas le modifier |
