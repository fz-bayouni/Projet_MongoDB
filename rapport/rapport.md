<!--
MODE D'EMPLOI (à supprimer avant de rendre)
- Remplacez tous les [À REMPLIR…], [CAPTURE …] et [RÉSULTAT RÉEL À AJOUTER] par vos vrais résultats.
- Les explications sont rédigées pour être adaptées : relisez, reformulez avec VOS mots (le sujet demande « en vos propres mots »).
- Les passages théoriques (sections 7-13) sont à relire et à vérifier dans la documentation officielle (voir Sources).
- Objectif : 8 à 12 pages une fois les captures insérées.
-->

# Projet M201 — Réplication et partitionnement MongoDB

**Application à une plateforme de commerce en ligne**

| | |
|---|---|
| Module | Comprendre les bases de données NoSQL (M201) |
| Formateur | SALHI ABDERRAHMAN |
| Membres du trinôme | [NOM Prénom 1] — [NOM Prénom 2] — [NOM Prénom 3] |
| Formation / classe | [À REMPLIR] |
| Année | [À REMPLIR] |

---

## Introduction

Notre plateforme de commerce en ligne connaît une croissance rapide. Sa base de données MongoDB tourne aujourd'hui sur **un serveur unique**. Cette architecture pose deux problèmes majeurs :

1. **Point de défaillance unique.** Si le serveur tombe en panne, le site devient inaccessible et les commandes en cours peuvent être perdues. Pour une boutique en ligne, chaque minute d'indisponibilité représente des ventes perdues et une perte de confiance.
2. **Capacité limitée.** Un seul serveur a une capacité de stockage et de traitement bornée. La croissance du nombre de clients et de commandes finira par la dépasser.

MongoDB propose deux mécanismes complémentaires pour répondre à ces problèmes : la **réplication** (jeu de réplicas) pour la haute disponibilité, et le **partitionnement** (sharding) pour la montée en charge horizontale. Dans ce projet, nous avons **mis en œuvre et testé la réplication** avec trois instances MongoDB lancées dans Docker, et nous avons **étudié par écrit le partitionnement**. Nous concluons par une recommandation d'architecture pour la plateforme.

## 1. Objectifs du projet

- Monter un jeu de réplicas de trois instances MongoDB et le mettre à l'épreuve.
- Vérifier la réplication des données du primary vers les secondaires.
- Provoquer la panne du primary, observer et mesurer l'élection, et constater que les données restent accessibles.
- Observer le retour de l'ancien primary dans le jeu de réplicas.
- Étudier le partitionnement : principe, architecture, choix d'une clé de partitionnement pour la collection des commandes.
- Répondre aux quatre questions du sujet et formuler une recommandation pour la plateforme.

## 2. Environnement technique

| Élément | Choix |
|---|---|
| Système hôte | [À REMPLIR : Windows/macOS/Linux, version] |
| Docker / Compose | [À REMPLIR : `docker --version`, `docker compose version`] |
| Image MongoDB | `mongo:7` (version exacte observée : [À REMPLIR : `db.version()`]) |
| Conteneurs | `mongo1`, `mongo2`, `mongo3` |
| Nom du jeu de réplicas | `rs0` |
| Réseau Docker | `mongo-net` (bridge) : les conteneurs communiquent par leur nom |
| Ports (hôte → conteneur) | 27017 → 27017 (mongo1), 27018 → 27017 (mongo2), 27019 → 27017 (mongo3) |
| Volumes | `mongo1-data`, `mongo2-data`, `mongo3-data` (données persistantes) ; `./scripts` monté en lecture seule dans `/scripts` |
| Base et collection de test | `ecommerce.orders` (12 commandes, voir `data/orders.json`) |

Chaque conteneur lance `mongod --replSet rs0 --bind_ip_all`. La politique de redémarrage est `no` : un conteneur que nous arrêtons volontairement pour le test ne repart pas tout seul.

**Schéma de l'architecture montée** : [SCHÉMA À INSÉRER ICI — voir `diagrams/architecture-replica-set.md`, avec les vrais rôles de mongo1, mongo2, mongo3]

## 3. Mise en place du jeu de réplicas

Les commandes ci-dessous sont exécutées dans le dossier `docker/`. Les scripts utilisés sont dans `docker/scripts/`.

### 3.1 Lancement des trois instances

- **Objectif** : démarrer trois instances MongoDB sur un même réseau Docker.
- **Commande** : `docker compose up -d --build` puis `docker compose ps`
- **Résultat** : [RÉSULTAT RÉEL À AJOUTER]
- **Capture** : [CAPTURE 01 À INSÉRER ICI]
- **Explication** : Docker Compose lit `docker-compose.yml` et démarre trois conteneurs à partir de la même image. Chacun est lancé avec `--replSet rs0`, qui indique qu'il fera partie du jeu de réplicas `rs0`. À ce stade, les instances sont encore indépendantes.

### 3.2 Vérification que les instances répondent

- **Objectif** : s'assurer que chaque instance accepte des commandes avant de les relier.
- **Commande** : `docker exec mongoN mongosh --quiet --eval "db.adminCommand({ping:1})"` pour N = 1, 2, 3
- **Résultat** : [RÉSULTAT RÉEL À AJOUTER]
- **Capture** : [CAPTURE 02 À INSÉRER ICI]
- **Explication** : la commande `ping` renvoie `ok: 1` quand le serveur est opérationnel. [À ADAPTER avec vos mots]

### 3.3 Initialisation du jeu de réplicas

- **Objectif** : relier les trois instances en un jeu de réplicas.
- **Commande** : `docker exec mongo1 mongosh --quiet --file /scripts/init-replica-set.js` (équivalent à `rs.initiate({...})` avec les trois membres `mongo1:27017`, `mongo2:27017`, `mongo3:27017`)
- **Résultat** : [RÉSULTAT RÉEL À AJOUTER]
- **Capture** : [CAPTURE 03 À INSÉRER ICI]
- **Explication** : `rs.initiate()` transmet la liste des membres à l'instance. Les membres s'échangent des heartbeats puis élisent un primary. Le primary élu est **[À REMPLIR]**.

### 3.4 Vérification de la configuration

- **Objectif** : vérifier que la configuration a été prise en compte.
- **Commande** : `docker exec mongo1 mongosh --quiet --file /scripts/check-status.js` (équivalent à `rs.conf()`)
- **Résultat** : [RÉSULTAT RÉEL À AJOUTER] — trois membres, un vote chacun, priorité 1, `electionTimeoutMillis` = [À REMPLIR].
- **Capture** : [CAPTURE 04 À INSÉRER ICI]
- **Explication** : chaque membre dispose d'un vote ; il y a donc trois votes et la majorité est de deux. Le paramètre `electionTimeoutMillis` est le délai sans nouvelles du primary après lequel un secondaire peut provoquer une élection.

### 3.5 Identification du primary et des secondaires

- **Objectif** : savoir quel membre joue quel rôle avant la panne.
- **Commande** : `check-status.js` ; `db.hello()`
- **Résultat** : primary = [À REMPLIR] ; secondaires = [À REMPLIR] et [À REMPLIR]
- **Capture** : [CAPTURE 05 À INSÉRER ICI]
- **Explication** : le primary est le seul membre qui accepte les écritures. Les secondaires copient ses opérations.

## 4. Vérification de la réplication des données

### 4.1 Insertion sur le primary

- **Objectif** : écrire des données sur le primary.
- **Commande** : `docker exec mongo1 mongosh "$RS" --quiet --file /scripts/insert-data.js`
- **Résultat** : [RÉSULTAT RÉEL À AJOUTER]
- **Capture** : [CAPTURE 06 À INSÉRER ICI]
- **Explication** : douze commandes (`orderId`, `customerId`, `product`, `price`, `status`, etc.) sont insérées dans `ecommerce.orders`. L'écriture est confirmée par la majorité des membres (`w: "majority"`) et enregistrée dans l'oplog du primary.

### 4.2 Lecture sur un secondaire

- **Objectif** : montrer que les données ont été copiées.
- **Commande** : `docker exec mongoN mongosh --quiet --file /scripts/check-replication.js`
- **Résultat** : [RÉSULTAT RÉEL À AJOUTER]
- **Capture** : [CAPTURE 07 À INSÉRER ICI]
- **Explication** : les documents sont visibles sur le secondaire [NOM]. Ce mécanisme repose sur l'**oplog** : un journal des opérations d'écriture tenu par le primary. Chaque secondaire lit ce journal et rejoue les opérations dans le même ordre. La réplication est **asynchrone** : un secondaire peut avoir un léger retard.

## 5. Test d'écriture directe sur un secondaire

- **Objectif** : constater qu'un secondaire refuse les écritures.
- **Commande** : `docker exec mongoN mongosh --quiet --file /scripts/test-write-secondary.js`
- **Résultat** : message obtenu : [RÉSULTAT RÉEL À AJOUTER — recopier le message exact et le codeName]
- **Capture** : [CAPTURE 08 À INSÉRER ICI]
- **Explication** : le nœud n'est pas le primary, il refuse donc l'écriture. Voir la réponse à la question 2 (section 12).

## 6. Simulation de panne du primary

Cette étape démontre la **haute disponibilité**. Nous avons placé un observateur (`watch-election.js`) sur un secondaire, puis arrêté le primary depuis un autre terminal. Toutes les heures sont en UTC.

- **Commande d'observation** : `docker exec mongoS mongosh --quiet --file /scripts/watch-election.js`
- **Commande d'arrêt** : `docker stop mongoX`
- **Captures** : [CAPTURE 09 À INSÉRER ICI] (avant la panne) — [CAPTURE 10 À INSÉRER ICI] (arrêt) — [CAPTURE 11 À INSÉRER ICI] (observation)

| Élément | Résultat |
|---|---|
| Primary avant panne | [À REMPLIR] |
| Heure d'arrêt | [À REMPLIR] |
| Nouveau Primary | [À REMPLIR] |
| Heure de l'élection | [À REMPLIR] |
| Temps d'élection | [À REMPLIR] |
| Ancien Primary après redémarrage | [À REMPLIR] |

### 6.1 Données après l'élection

- **Commande** : voir étape 12 de `simulation/05_test_election.md`
- **Résultat** : [RÉSULTAT RÉEL À AJOUTER] (nombre de commandes avant/après, écriture acceptée ou non)
- **Capture** : [CAPTURE 12 À INSÉRER ICI] (nouveau primary) — [CAPTURE 13 À INSÉRER ICI] (données)
- **Explication** : [À ADAPTER] les données sont toujours accessibles et le nouveau primary accepte les écritures : le service n'est interrompu que pendant l'élection.

### 6.2 Redémarrage de l'ancien primary

- **Commande** : `docker start mongoX`, puis `check-status.js` et `check-replication.js` sur ce nœud
- **Résultat** : l'ancien primary revient avec le rôle [À REMPLIR]
- **Captures** : [CAPTURE 14 À INSÉRER ICI] — [CAPTURE 15 À INSÉRER ICI]
- **Explication** : un membre qui revient rejoint le jeu de réplicas en secondaire et rattrape son retard en lisant l'oplog du primary actuel. Il ne reprend pas automatiquement le rôle de primary.

## 7. Analyse de l'élection

**Ce que nous avons mesuré.** Le primary [ANCIEN PRIMARY] a été arrêté à [HEURE]. Le nouveau primary [NOUVEAU PRIMARY] a été détecté à [HEURE]. Le temps d'élection est donc de [DURÉE] secondes. Nous l'avons constaté par : (1) la sortie horodatée de `watch-election.js` (capture 11) ; (2) [`rs.status()` / les logs `docker logs`, capture 18 — à confirmer selon ce que vous avez fait].

**Mécanisme (explication à vérifier dans la documentation).** Les membres échangent des heartbeats, par défaut toutes les 2 secondes. Quand un secondaire n'a plus de nouvelles du primary pendant `electionTimeoutMillis` (10 secondes par défaut), il se déclare candidat et demande les votes des autres membres. Un membre ne vote que s'il juge le candidat suffisamment à jour (son oplog n'est pas en retard). Le candidat qui obtient la **majorité** des votes devient primary. MongoDB utilise pour cela un protocole de consensus de la famille de Raft, avec un numéro de **terme** (term) qui permet de rejeter les messages d'un ancien primary.

**Comparaison avec notre mesure.** [À REMPLIR : comparez votre durée à `electionTimeoutMillis`. Une durée proche de 10 s correspond à une détection par expiration du délai. Une durée beaucoup plus courte peut venir d'un arrêt propre : en cas d'arrêt normal, un primary peut abandonner volontairement son rôle avant de s'éteindre. Si vous avez testé `docker kill`, comparez les deux essais.]

**Que se passe-t-il pendant l'élection ?** Il n'y a pas de primary : les écritures sont impossibles, et les applications doivent réessayer. Les pilotes MongoDB gèrent cela avec les écritures réessayables (retryable writes).

**Risque de rollback.** Avec une réplication asynchrone, une écriture confirmée uniquement par l'ancien primary (`w: 1`) avant sa panne peut ne pas avoir été copiée. Si le nouveau primary ne l'a pas, l'opération est annulée (**rollback**) quand l'ancien primary revient. L'écriture avec `w: "majority"` évite ce risque : c'est une raison pour laquelle notre script d'insertion l'utilise.

## 8. Le partitionnement MongoDB (sharding)

Le partitionnement répartit **une collection sur plusieurs serveurs**. Chaque serveur ne stocke qu'une partie des données.

- **Shards** : sous-ensembles des données. En production, chaque shard est lui-même un jeu de réplicas.
- **Serveurs de configuration (config servers)** : jeu de réplicas qui stocke les métadonnées du cluster (quelle plage de la clé se trouve sur quel shard).
- **mongos** : routeur auquel s'adressent les applications. Il consulte les métadonnées et dirige chaque requête vers le ou les bons shards.
- **Clé de partitionnement (shard key)** : champ (ou combinaison de champs) dont la valeur détermine le shard d'un document.
- **Distribution des données** : les documents sont regroupés en **chunks** (plages de valeurs de la clé, 128 Mo par défaut). Un processus appelé **balancer** déplace des chunks entre shards pour équilibrer les volumes.
- **Requêtes ciblées** : si la requête contient la shard key, `mongos` ne contacte que le shard concerné.
- **Scatter-gather** : sans la shard key, `mongos` interroge tous les shards et fusionne les résultats ; c'est plus coûteux.

[SCHÉMA À INSÉRER ICI — voir `schemas/sharding.md`]

Nous n'avons pas déployé de cluster partitionné : cette partie est traitée à l'écrit, conformément au sujet.

## 9. Choix de la clé de partitionnement pour la collection `orders`

**Critères techniques.** Une bonne clé doit avoir : (a) une **cardinalité élevée** (beaucoup de valeurs distinctes, pour pouvoir découper en chunks) ; (b) une **fréquence faible** (aucune valeur ne concentre une part énorme des documents) ; (c) une évolution **non monotone** (sinon toutes les nouvelles écritures atterrissent sur le même shard) ; (d) un bon alignement avec les **requêtes** les plus fréquentes (pour viser un seul shard).

| Clé candidate | Avantages | Limites |
|---|---|---|
| `customerId` | Haute cardinalité ; requêtes « commandes d'un client » ciblées ; les écritures se répartissent entre les clients actifs | Un client très actif concentre beaucoup de documents (fréquence élevée pour cette valeur) ; si les identifiants sont séquentiels et que la clé est ranged, les nouveaux clients écrivent sur le dernier chunk |
| `orderId` | Cardinalité maximale (unique) ; avec un hachage, répartition parfaite | Si ranged et séquentiel (ORD001, ORD002…) : **hotspot** sur le dernier chunk. Les requêtes par client ne sont pas ciblées |
| `createdAt` | Pratique pour des requêtes par période | **Monotone croissante** : toutes les nouvelles commandes vont au même shard → hotspot ; cardinalité moyenne (beaucoup de commandes à la même seconde) |
| `productId` | Utile pour des requêtes par produit | Cardinalité limitée (catalogue) ; forte inégalité (produits populaires) ; ne correspond pas aux requêtes principales sur les commandes |

**Choix proposé** *(à valider ou ajuster par l'équipe)* : **`{ customerId: "hashed" }`**. Le hachage répartit uniformément les écritures et évite le hotspot, même si les identifiants sont séquentiels. Les requêtes par égalité sur `customerId` (historique d'un client) restent **ciblées** sur un seul shard. Limite : les requêtes par plage de clients ne sont pas ciblées, et un client exceptionnellement actif concentre ses commandes dans un seul chunk. Alternative envisageable si les requêtes « commandes d'un client sur une période » dominent : une clé composée commençant par `customerId` suivie de `createdAt`, qui permet de subdiviser les chunks d'un gros client.

**Clé à éviter absolument** : `createdAt` (ou un `_id` de type ObjectId, lui aussi croissant) en partitionnement par plage. Les nouvelles commandes ont toutes une date plus récente que les précédentes : elles tombent dans le chunk qui contient la plus grande valeur, donc sur **un seul shard**, qui concentre toute l'écriture pendant que les autres restent presque inactifs. Il faut aussi éviter une clé à faible cardinalité comme `status` (quelques valeurs seulement : impossible de répartir au-delà de ce nombre de valeurs).

*(Information utile : depuis MongoDB 5.0, il est possible de changer la clé d'une collection existante avec `reshardCollection`, mais l'opération est coûteuse ; mieux vaut bien choisir dès le départ.)*

## 10. Réplication et partitionnement : comparaison

| | Réplication (jeu de réplicas) | Partitionnement (sharding) |
|---|---|---|
| Besoin couvert | Haute disponibilité, redondance | Scalabilité horizontale (volume, débit) |
| Données par serveur | Copie complète | Une partie des données |
| Panne d'un serveur | Tolérée : élection d'un nouveau primary | Les données du shard sont indisponibles si le shard n'est pas lui-même répliqué |
| Capacité de stockage | Celle d'un seul serveur | Somme des shards |
| Écritures | Un seul primary | Réparties entre les primaries des shards |
| Complexité | Faible | Plus élevée (config servers, mongos, choix de clé) |

## 11. Le théorème CAP

Le théorème CAP affirme qu'un système de données distribué ne peut pas garantir simultanément, **en cas de partition réseau**, la **cohérence** (C : tous les clients voient la même donnée à jour), la **disponibilité** (A : chaque requête adressée à un nœud non défaillant reçoit une réponse) et la **tolérance au partitionnement** (P : le système continue à fonctionner malgré la perte de messages entre nœuds). Comme les partitions réseau ne peuvent pas être exclues, le choix réel se fait entre C et A **pendant** la partition.

**Position de MongoDB.** On dit souvent que MongoDB est « CP », mais la réalité est plus nuancée :

- **Écritures** : avec un jeu de réplicas, si un primary est isolé dans la minorité, il abandonne son rôle ; seule la partie qui détient la majorité peut élire un primary et accepter des écritures. Le côté minoritaire refuse les écritures : MongoDB privilégie la **cohérence** à la disponibilité des écritures.
- **Lectures** : cela dépend de la configuration. Avec une *read preference* `primary` (par défaut), les lectures passent par le primary. Avec `secondary` ou `secondaryPreferred`, on peut lire sur des nœuds en retard : la disponibilité des lectures augmente, mais les données peuvent être **légèrement périmées** (cohérence à terme).
- **Write concern** : `w: 1` renvoie la confirmation dès que le primary a écrit ; une écriture non répliquée peut être annulée (rollback) après un changement de primary. `w: "majority"` attend la confirmation de la majorité : cela garantit que l'écriture survivra à une élection. Le *read concern* (`local`, `majority`, `linearizable`) règle de la même façon le niveau de cohérence des lectures.
- La définition de la disponibilité du théorème CAP est stricte (tout nœud non défaillant doit répondre) ; MongoDB offre en pratique une **haute disponibilité** grâce à l'élection automatique, mais pas la disponibilité « CAP » des écritures dans la minorité d'une partition.

Dans notre simulation, [À REMPLIR : relier à vos observations — période sans primary pendant l'élection ; écriture refusée lorsque deux membres sont indisponibles].

## 12. Réponses aux quatre questions du sujet

**Question 1 — Que se passe-t-il si deux membres sur trois deviennent indisponibles ? Le jeu de réplicas peut-il encore accepter des écritures ?**
Non. Pour qu'un membre soit primary, il doit voir la **majorité** des membres votants, soit 2 sur 3. Avec un seul membre en vie, aucune majorité n'est possible : le membre restant ne peut pas être élu, et un primary qui perd la majorité abandonne son rôle et devient secondaire. Il n'y a donc plus de primary et **aucune écriture n'est acceptée**. Les lectures restent possibles sur le membre survivant si la read preference l'autorise. Ce comportement évite qu'un membre isolé accepte des écritures qui entreraient en conflit avec celles de l'autre partie du jeu. *Dans notre simulation (étape 15)* : [RÉSULTAT RÉEL À AJOUTER : état du survivant, message d'erreur, captures 16 et 17].

**Question 2 — Pourquoi une écriture sur un secondaire est-elle refusée, alors que la lecture y est possible ?**
Un secondaire reçoit ses données du primary en rejouant l'oplog. Si on pouvait écrire directement sur lui, les copies divergeraient et il faudrait résoudre des conflits ; MongoDB choisit un modèle à **un seul primary** qui impose un ordre unique aux écritures. La lecture, elle, ne modifie pas les données : elle est sans danger pour la cohérence des copies. Le prix à payer est que la donnée lue sur un secondaire peut avoir un léger retard. *Dans notre simulation* : [RÉSULTAT RÉEL À AJOUTER : message d'erreur obtenu à l'étape 8].

**Question 3 — Quelle clé de partitionnement pour la collection des commandes ? Laquelle éviter ?**
Voir la section 9. Notre choix : `{ customerId: "hashed" }` (répartition uniforme, requêtes par client ciblées). À éviter : `createdAt` ou un identifiant croissant en partitionnement par plage, qui crée un hotspot sur le dernier chunk ; et les clés à faible cardinalité comme `status`.

**Question 4 — Le partitionnement et la réplication répondent-ils au même besoin ? Une entreprise peut-elle employer les deux ensemble ?**
Non, ils répondent à deux besoins différents : la réplication assure la **disponibilité** et la **redondance** (chaque membre a toutes les données) ; le partitionnement assure la **scalabilité** (chaque shard a une partie des données). Ils se combinent : dans un cluster partitionné, chaque shard est un jeu de réplicas, et les serveurs de configuration forment eux aussi un jeu de réplicas. C'est l'architecture standard en production.

## 13. Recommandation pour la plateforme

1. **Court terme (obligatoire)** : remplacer le serveur unique par un **jeu de réplicas à trois membres**, idéalement sur trois machines (ou zones) distinctes. Cela supprime le point de défaillance unique et protège les commandes. Utiliser `w: "majority"` pour les commandes et paiements, et un client qui gère la reconnexion automatique.
2. **Moyen terme (quand le volume le justifie)** : si un seul serveur ne suffit plus (stockage, mémoire, débit d'écritures), passer à un **cluster partitionné** : plusieurs shards, chacun étant un jeu de réplicas à trois membres, trois config servers, et plusieurs `mongos`. Clé de partitionnement proposée pour `orders` : `{ customerId: "hashed" }`.
3. **Surveillance** : superviser le retard de réplication et l'état des membres, et tester régulièrement la bascule.
4. **Principe de prudence** : ne pas partitionner trop tôt : le partitionnement ajoute de la complexité. La réplication est le premier pas.

## Conclusion

Notre simulation a montré [À REMPLIR : résumé de vos résultats réels : réplication, durée d'élection, données disponibles, retour en secondaire, comportement avec deux membres arrêtés]. Pour une plateforme de commerce en ligne, un jeu de réplicas à trois membres est la mesure la plus urgente, car il élimine le point de défaillance unique. Le partitionnement, avec une clé hachée sur `customerId`, viendra ensuite répondre à la croissance du volume, en conservant la réplication au sein de chaque shard.

## Sources

[À COMPLÉTER avec la date de consultation — voir `sources/sources.md`]
- MongoDB Manual — Replication, Replica Set Elections, Replica Set Oplog, Rollbacks, Write Concern, Read Concern, Read Preference.
- MongoDB Manual — Sharding, Shard Keys, Hashed Sharding, Ranged Sharding, Config Servers, Query Router (mongos).
- MongoDB — article sur le théorème CAP ; Brewer, « CAP Twelve Years Later ».
- Docker Hub — image officielle `mongo`.
