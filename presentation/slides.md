# Slides (12) — texte exact, schéma, ce qu'il faut dire

> Les [À REMPLIR] sont à remplacer par vos vrais résultats. Les slides doivent rester sobres : titre + schéma + 2 à 4 lignes maximum.

---
## Slide 1 — Titre  *(Étudiant 1)*
**Texte sur la slide**
- Réplication et partitionnement MongoDB
- Application à une plateforme e-commerce
- [NOM 1] · [NOM 2] · [NOM 3] — Formateur : SALHI ABDERRAHMAN — [Classe, année]

**Schéma** : logo MongoDB + Docker (facultatif).
**À dire** : se présenter, annoncer le plan et la répartition (qui parle de quoi).

---
## Slide 2 — Le problème  *(Étudiant 1)*
**Texte**
- 1 seul serveur MongoDB
- Panne = site inaccessible, commandes perdues
- Croissance = capacité limitée
- → Deux réponses : **réplication** + **partitionnement**

**Schéma** : un serveur barré d'une croix rouge relié à des clients.
**À dire** : le scénario de l'entreprise ; la différence entre disponibilité et capacité.

---
## Slide 3 — Le jeu de réplicas  *(Étudiant 1)*
**Texte**
- Plusieurs instances = mêmes données
- 1 Primary · des Secondaries
- Notre montage : 3 membres, `rs0`, Docker

**Schéma** : `schemas/replica-set.md` (version simplifiée) + schéma de notre architecture (`mongo1/2/3`, ports 27017-27019, réseau `mongo-net`).
**À dire** : le montage réalisé et la commande d'initialisation. Résultat : primary = [À REMPLIR].

---
## Slide 4 — Primary / Secondary et circulation des données  *(Étudiant 1)*
**Texte**
- Écritures → Primary → **oplog**
- Secondaries rejouent l'oplog
- Secondary : lecture OK, **écriture refusée**

**Schéma** : flèches Primary → oplog → Secondaries ; capture 07 (données sur secondaire) et capture 08 (écriture refusée).
**À dire** : l'oplog ; réplication asynchrone ; montrer les captures : 12 commandes sur le secondaire ; message d'erreur obtenu : [À REMPLIR].

---
## Slide 5 — L'élection  *(Étudiant 2)*
**Texte**
- Heartbeats toutes les 2 s
- Primary silencieux > `electionTimeoutMillis` → élection
- Un candidat + la **majorité** des votes → nouveau Primary

**Schéma** : schéma « panne et élection » de `schemas/replica-set.md` + capture 11 (watch-election).
**À dire** : le mécanisme, puis **le résultat** : arrêt à [HEURE], nouveau primary [NOM] à [HEURE], durée [X s]. Les données sont toujours là ; l'écriture marche.

---
## Slide 6 — Pourquoi 3 membres ? La majorité  *(Étudiant 2)*
**Texte**
- Majorité = ⌊n/2⌋ + 1
- 3 membres → tolère 1 panne
- 4 membres → tolère aussi 1 panne
- 2 sur 3 en panne → **plus d'écriture**

**Schéma** : le tableau membres / majorité / pannes tolérées de `schemas/replica-set.md`.
**À dire** : pourquoi impair ; résultat de notre test avec deux membres arrêtés : [À REMPLIR].

---
## Slide 7 — Le partitionnement (sharding)  *(Étudiant 2)*
**Texte**
- Une collection répartie sur plusieurs serveurs
- Chaque **shard** = une partie des données
- Objectif : **scalabilité** (volume, débit)

**Schéma** : `diagrams/replication-vs-sharding.md` (partie sharding).
**À dire** : la différence entre copier (réplication) et découper (sharding) ; chunks et balancer en une phrase.

---
## Slide 8 — Architecture d'un cluster partitionné  *(Étudiant 2)*
**Texte**
- **mongos** : routeur
- **Config servers** : métadonnées
- **Shards** : chacun = replica set

**Schéma** : `schemas/sharding.md`.
**À dire** : le chemin d'une requête ; requête ciblée vs scatter-gather. Préciser que cette partie est traitée à l'écrit (pas implémentée).

---
## Slide 9 — La clé de partitionnement  *(Étudiant 3)*
**Texte**
- Détermine le shard de chaque document
- Bonne clé : cardinalité élevée · fréquence faible · pas monotone
- Notre choix pour `orders` : `customerId` **haché**
- À éviter : `createdAt` seul (hotspot)

**Schéma** : deux barres de répartition : `createdAt` (un shard saturé) vs `customerId` haché (uniforme) — schéma conceptuel, pas de chiffres inventés.
**À dire** : le tableau comparatif `customerId` / `orderId` / `createdAt` / `productId` (rapport, section 9).

---
## Slide 10 — Réplication vs Partitionnement  *(Étudiant 3)*
**Texte**
- Réplication = disponibilité
- Partitionnement = scalabilité
- Les deux ensemble : chaque shard est un replica set

**Schéma** : tableau de `diagrams/replication-vs-sharding.md`.
**À dire** : ce ne sont pas des alternatives. Rappeler notre redémarrage de l'ancien primary : il revient en [RÔLE OBSERVÉ] (résultat réel).

---
## Slide 11 — Le théorème CAP  *(Étudiant 3)*
**Texte**
- C · A · P : pendant une partition, choisir C ou A
- MongoDB : écritures **cohérentes** (majorité requise)
- Réglable : write concern, read concern, read preference

**Schéma** : triangle CAP avec MongoDB annoté « cohérence des écritures » + une ligne « lectures sur secondaire = possible retard ».
**À dire** : ne pas dire seulement « MongoDB = CP » ; expliquer les nuances (rapport, section 11) et relier à notre test : écriture refusée sans majorité.

---
## Slide 12 — Conclusion et recommandation  *(Étudiant 3)*
**Texte**
- Maintenant : replica set à 3 membres
- Ensuite : sharding (`customerId` haché) avec chaque shard répliqué
- Notre simulation : élection en [X s], 0 donnée perdue [à confirmer], retour en secondaire

**Schéma** : tableau de synthèse des mesures réelles (extrait de `rapport/donnees-election.md`).
**À dire** : la synthèse des résultats et la recommandation ; remercier et ouvrir aux questions.
