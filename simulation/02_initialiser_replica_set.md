# Étapes 3, 4 et 5 — Initialiser et vérifier le Replica Set, identifier Primary/Secondary

## Étape 3 — Initialisation

**Objectif.** Relier les trois instances en un jeu de réplicas nommé `rs0`.

**Commande.**
```bash
docker exec mongo1 mongosh --quiet --file /scripts/init-replica-set.js
```
(équivalent manuel : `rs.initiate({_id:"rs0", members:[{_id:0,host:"mongo1:27017"},{_id:1,host:"mongo2:27017"},{_id:2,host:"mongo3:27017"}]})`)

**Résultat attendu.** Un document `ok: 1` pour `rs.initiate`, puis une ligne indiquant quel membre a été élu primary. Le nom du primary **n'est pas garanti** : relevez celui que vous obtenez.

**Capture 03.** La sortie complète du script.

**Explication (à adapter).**
« `rs.initiate()` donne à l'instance sur laquelle on l'exécute la liste des membres. Les trois instances s'échangent des messages (heartbeats), et une élection désigne un primary parmi elles. Le nom du primary obtenu est : **[À REMPLIR APRÈS LA SIMULATION]**. »

## Étape 4 — Vérification de la configuration

**Objectif.** Vérifier que la configuration est bien prise en compte (3 membres, 1 vote chacun, priorité 1).

**Commande.**
```bash
docker exec mongo1 mongosh --quiet --file /scripts/check-status.js
```
(équivalent manuel : `rs.conf()`)

**Résultat attendu.** Un tableau de configuration avec 3 membres (`votes: 1`, `priority: 1`) et les paramètres `electionTimeoutMillis` et `heartbeatIntervalMillis`.

**Capture 04.** La partie « Configuration » du résultat.

**Explication (à adapter).**
« Chaque membre a un vote : il y a donc 3 votes au total, et la majorité est de 2. Le paramètre `electionTimeoutMillis` vaut **[À REMPLIR : valeur lue]** : c'est le délai sans nouvelles du primary après lequel un secondaire peut déclencher une élection. »

## Étape 5 — Identifier le Primary et les Secondaries

**Objectif.** Savoir qui est qui avant de provoquer la panne.

**Commande.**
```bash
docker exec mongo1 mongosh --quiet --file /scripts/check-status.js
docker exec mongo1 mongosh --quiet --eval "db.hello()"
docker exec mongo2 mongosh --quiet --eval "db.hello().secondary"
```

**Résultat attendu.** Un membre `PRIMARY`, deux membres `SECONDARY`. Le champ `primary` de `db.hello()` donne le nom du primary.

**Capture 05.** Le tableau « État des membres » avec les lignes PRIMARY / SECONDARY / SECONDARY.

**Explication (à adapter).**
« Le primary est **[À REMPLIR]** ; il est le seul à accepter les écritures. Les deux autres membres, **[À REMPLIR]** et **[À REMPLIR]**, sont secondaires : ils copient les opérations du primary. »
