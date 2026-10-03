# Étapes 6 et 7 — Insérer des commandes et vérifier la réplication

## Étape 6 — Insertion sur le Primary

**Objectif.** Écrire des données sur le primary.

**Commande.** (la connexion « replicaSet » trouve toute seule le primary)
```bash
docker exec mongo1 mongosh "$RS" --quiet --file /scripts/insert-data.js
```
(PowerShell : `docker exec mongo1 mongosh $RS --quiet --file /scripts/insert-data.js`)

**Résultat attendu.** « Documents insérés : 12 » et « Total dans ecommerce.orders : 12 ». La ligne « primary courant » doit correspondre au primary relevé à l'étape 5.

**Capture 06.** La sortie du script.

**Explication (à adapter).**
« Les 12 commandes sont insérées dans la collection `ecommerce.orders`. L'écriture est acceptée par le primary et enregistrée dans son oplog. L'option `w: "majority"` demande que la majorité des membres ait confirmé l'écriture avant de répondre. »

## Étape 7 — Lecture sur un Secondary

**Objectif.** Montrer que les données ont été copiées sur un secondaire.

**Commande.** (choisir un conteneur qui est SECONDARY ; ici `mongo2` à titre d'exemple)
```bash
docker exec mongo2 mongosh --quiet --file /scripts/check-replication.js
```
(complément facultatif : lancer la même commande sur le deuxième secondaire)

**Résultat attendu.** `primary ? false | secondary ? true`, un nombre de commandes égal à 12 et la liste des commandes.

**Capture 07.** La sortie complète (l'en-tête du nœud ET la liste des commandes).

**Explication (à adapter).**
« Les documents insérés sur le primary sont visibles sur le secondaire **[NOM]**. Ils y ont été copiés automatiquement en rejouant l'oplog. La réplication est asynchrone : le secondaire peut avoir un très léger retard, mais il rattrape rapidement le primary. »
