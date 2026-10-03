# Étapes 13 et 14 — Redémarrer l'ancien Primary et vérifier son rôle

## Étape 13 — Redémarrage

**Objectif.** Observer ce que devient l'ancien primary lorsqu'il revient.

**Commande.**
```bash
date -u +%T.%3N ; docker start mongoX ; docker compose ps
```
(`mongoX` = l'ancien primary arrêté à l'étape 9)

**Capture 14.** Le terminal avec le redémarrage.

## Étape 14 — Vérification de son rôle

**Commande** (attendre 10 à 20 secondes, puis) :
```bash
docker exec mongo2 mongosh --quiet --file /scripts/check-status.js
```
Pour vérifier qu'il a récupéré les données de l'étape 12, lancer `check-replication.js` **sur lui** :
```bash
docker exec mongoX mongosh --quiet --file /scripts/check-replication.js
```

**Résultat attendu.** L'ancien primary apparaît avec l'état `SECONDARY` (il peut passer brièvement par `STARTUP2` ou `RECOVERING`). Il reprend le rôle de primary **seulement** si une nouvelle élection est déclenchée, ce qui n'est pas automatique. Le nombre de commandes qu'il voit doit être égal à celui du primary actuel. Relevez ce que vous observez réellement.

**Capture 15.** Le tableau des membres avec l'ancien primary revenu, et la commande `check-replication.js` exécutée sur lui.

**Rôle repris par l'ancien primary :** `[RÉSULTAT RÉEL À AJOUTER]`
**Nombre de commandes visibles sur lui :** `[RÉSULTAT RÉEL À AJOUTER]`

**Explication (à adapter).**
« Quand l'ancien primary revient, il rejoint le jeu de réplicas comme secondaire : il rattrape les opérations qu'il a manquées en lisant l'oplog du nouveau primary. Il ne reprend pas le rôle de primary, puisqu'un primary légitime existe déjà. »
