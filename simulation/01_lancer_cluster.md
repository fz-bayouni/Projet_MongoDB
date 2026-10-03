# Étapes 1 et 2 — Lancer les 3 MongoDB et vérifier qu'ils répondent

> **Avant de commencer.** Ouvrez deux terminaux dans le dossier `docker/`.
> Prenez l'habitude de **taper `date -u` (ou la commande PowerShell) avant les étapes importantes** : les heures UTC serviront pour l'analyse de l'élection.
>
> | | Bash / Git Bash / WSL | PowerShell |
> |---|---|---|
> | Heure UTC | `date -u +%T.%3N` | `(Get-Date).ToUniversalTime().ToString("HH:mm:ss.fff")` |
> | URI du replica set | `RS="mongodb://mongo1:27017,mongo2:27017,mongo3:27017/?replicaSet=rs0"` | `$RS="mongodb://mongo1:27017,mongo2:27017,mongo3:27017/?replicaSet=rs0"` |

## Étape 1 — Lancement des 3 instances

**Objectif.** Démarrer trois instances MongoDB (`mongo1`, `mongo2`, `mongo3`) sur un même réseau Docker, chacune avec son volume.

**Commande.**
```bash
docker compose up -d --build
docker compose ps
```

**Résultat attendu.** Trois conteneurs `mongo1`, `mongo2`, `mongo3` avec l'état `running` (puis `healthy` après quelques secondes). Ports hôte : 27017, 27018, 27019.

**Capture 01.** La sortie de `docker compose ps` avec les trois conteneurs visibles. → voir `rapport/captures-a-prendre.md`.

**Explication (à adapter).**
« La commande `docker compose up -d` lit le fichier `docker-compose.yml` et démarre trois conteneurs à partir de la même image `mongo:7`. Chaque conteneur lance `mongod` avec l'option `--replSet rs0`, ce qui annonce qu'il fera partie du jeu de réplicas `rs0`. Pour l'instant, les trois instances sont indépendantes : le jeu de réplicas n'est pas encore configuré. »

## Étape 2 — Vérifier que les trois instances répondent

**Objectif.** Prouver que chaque `mongod` accepte des commandes avant de les relier.

**Commande.**
```bash
docker exec mongo1 mongosh --quiet --eval "db.adminCommand({ping:1})"
docker exec mongo2 mongosh --quiet --eval "db.adminCommand({ping:1})"
docker exec mongo3 mongosh --quiet --eval "db.adminCommand({ping:1})"
```

**Résultat attendu.** Chaque commande renvoie un document contenant `ok: 1`.

**Capture 02.** Les trois réponses `ping` dans la même capture.

**Explication (à adapter).**
« La commande `ping` renvoie `ok: 1` si le serveur est opérationnel. Les trois instances répondent : elles sont prêtes à être configurées en jeu de réplicas. »

---
**Notes de fonctionnement (pour la partie « environnement technique » du rapport)**
- **Réseau Docker** : `mongo-net` (bridge). Les conteneurs se trouvent par leur nom (`mongo1:27017`…). C'est pour cela que la configuration du replica set utilise ces noms.
- **Ports** : chaque `mongod` écoute sur 27017 *dans* son conteneur ; l'hôte les expose sur 27017/27018/27019.
- **Volumes** : `mongo1-data`, `mongo2-data`, `mongo3-data` (persistance des données). Les scripts sont montés en lecture seule dans `/scripts`.
- **Connexion depuis l'hôte** (optionnel) : `mongosh "mongodb://localhost:27018/?directConnection=true"`. La découverte automatique du replica set ne fonctionne pas depuis l'hôte, car les membres s'annoncent sous les noms `mongo1`, `mongo2`, `mongo3`, connus seulement dans le réseau Docker. Nous passons donc par `docker exec`.
