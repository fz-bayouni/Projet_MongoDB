# Checklist des captures d'écran

Règle du sujet : *« Une capture sans explication ne vaut rien. »* Les captures doivent être **lisibles** (zoom du terminal, police assez grande) et **commentées** par la phrase proposée.
Barème concerné : « Étapes documentées avec captures commentées » (2 pts) + les points de la simulation (B).

**☐ Capture 01 — Les trois conteneurs démarrés**
- Doit montrer : `mongo1`, `mongo2`, `mongo3` en état `running`/`healthy`, avec les ports.
- Commande : `docker compose ps`
- Barème : B « Jeu de réplicas fonctionnel à trois membres » (2 pts).
- Phrase : « Les trois instances MongoDB sont démarrées dans des conteneurs distincts sur le réseau mongo-net. »

**☐ Capture 02 — Les trois instances répondent**
- Doit montrer : trois `ok: 1`.
- Commande : `docker exec mongoN mongosh --quiet --eval "db.adminCommand({ping:1})"` (×3)
- Barème : B (3 membres) / C (étapes documentées).
- Phrase : « Chaque instance répond au ping : elles sont prêtes à être configurées. »

**☐ Capture 03 — Initialisation du replica set**
- Doit montrer : `ok: 1` et le primary élu.
- Commande : `docker exec mongo1 mongosh --quiet --file /scripts/init-replica-set.js`
- Barème : B (3 membres, 2 pts).
- Phrase : « Le jeu de réplicas rs0 est initialisé ; [PRIMARY] a été élu primary. »

**☐ Capture 04 — Configuration du replica set**
- Doit montrer : 3 membres, `votes`, `priority`, `electionTimeoutMillis`.
- Commande : `docker exec mongo1 mongosh --quiet --file /scripts/check-status.js` (partie configuration) ou `rs.conf()`
- Barème : B (la configuration est bien prise en compte).
- Phrase : « La configuration contient trois membres ayant chacun un vote. La majorité est donc de deux votes. »

**☐ Capture 05 — Rôles des membres (Primary / Secondary)**
- Doit montrer : un PRIMARY et deux SECONDARY.
- Commande : `check-status.js` (tableau des membres)
- Barème : B (3 membres) / C (schéma d'architecture, à cohérer avec cette capture).
- Phrase : « [PRIMARY] est le primary ; [S1] et [S2] sont secondaires. »

**☐ Capture 06 — Insertion des commandes sur le primary**
- Doit montrer : « Documents insérés : 12 » et le primary courant.
- Commande : `docker exec mongo1 mongosh "$RS" --quiet --file /scripts/insert-data.js`
- Barème : B « Vérification de la réplication » (2 pts, première moitié).
- Phrase : « Douze commandes sont insérées via le primary avec une confirmation majoritaire. »

**☐ Capture 07 — Données visibles sur un secondaire**
- Doit montrer : `primary ? false | secondary ? true`, le nombre de commandes, la liste.
- Commande : `docker exec mongoN mongosh --quiet --file /scripts/check-replication.js`
- Barème : B « Vérification de la réplication » (2 pts).
- Phrase : « Les mêmes documents sont présents sur le secondaire [NOM] : la réplication fonctionne. »

**☐ Capture 08 — Écriture refusée sur un secondaire**
- Doit montrer : le message d'erreur exact et le `codeName`.
- Commande : `docker exec mongoN mongosh --quiet --file /scripts/test-write-secondary.js`
- Barème : B « Écriture refusée sur un secondaire » (1 pt) + question 2.
- Phrase : « MongoDB refuse l'écriture car ce nœud n'est pas le primary. »

**☐ Capture 09 — État avant la panne**
- Doit montrer : le primary identifié, l'heure UTC.
- Commande : `check-status.js` + `date -u +%T.%3N`
- Barème : B « Arrêt du primaire et observation » (2 pts) ; C « Analyse de l'élection ».
- Phrase : « Avant la panne, [PRIMARY] est primary. L'heure est [HH:MM:SS]. »

**☐ Capture 10 — Arrêt du primary**
- Doit montrer : `docker stop mongoX` encadré par deux heures UTC.
- Commande : `date -u +%T.%3N ; docker stop mongoX ; date -u +%T.%3N`
- Barème : B (2 pts) ; C (analyse : durée).
- Phrase : « Le primary est arrêté à [HH:MM:SS.mmm]. »

**☐ Capture 11 — Observation de l'élection**
- Doit montrer : la sortie horodatée de `watch-election.js`, de la perte du primary au nouveau primary.
- Commande : `docker exec mongoS mongosh --quiet --file /scripts/watch-election.js`
- Barème : B (2 pts) ; C « Analyse de l'élection » (1 pt).
- Phrase : « Pendant [DURÉE], le jeu de réplicas n'a pas de primary ; puis [NOUVEAU PRIMARY] est élu. »

**☐ Capture 12 — Nouveau primary**
- Doit montrer : le tableau des membres avec le nouveau PRIMARY et l'ancien en `health: 0`.
- Commande : `check-status.js` sur un membre vivant
- Barème : B (2 pts).
- Phrase : « [NOUVEAU PRIMARY] a obtenu la majorité (2 votes sur 3). »

**☐ Capture 13 — Données après l'élection**
- Doit montrer : 12 commandes toujours présentes + nouvelle insertion acceptée.
- Commande : voir `simulation/05_test_election.md`, étape 12
- Barème : B (2 pts : données toujours accessibles).
- Phrase : « Les données sont intactes et le nouveau primary accepte les écritures : le service continue. »

**☐ Capture 14 — Redémarrage de l'ancien primary**
- Doit montrer : `docker start mongoX` et `docker compose ps`.
- Commande : `docker start mongoX`
- Barème : B « Redémarrage et retour en secondaire » (1 pt).
- Phrase : « L'ancien primary est redémarré à [HH:MM:SS]. »

**☐ Capture 15 — Ancien primary devenu secondaire**
- Doit montrer : son état (SECONDARY) et le nombre de commandes qu'il voit.
- Commande : `check-status.js` puis `check-replication.js` sur lui
- Barème : B (1 pt).
- Phrase : « L'ancien primary revient en secondaire et a rattrapé les données. »

**☐ Capture 16 — Deux membres arrêtés : état du survivant**
- Doit montrer : un seul membre vivant, aucun primary.
- Commande : `docker stop mongoA mongoB` puis `check-status.js`
- Barème : C question 1 / « Étapes documentées ».
- Phrase : « Sans majorité, plus aucun primary n'est élu. »

**☐ Capture 17 — Écriture impossible avec deux membres arrêtés**
- Doit montrer : le message d'erreur.
- Commande : `test-write-secondary.js` sur le survivant
- Barème : C question 1.
- Phrase : « Le jeu de réplicas n'accepte plus d'écritures sans majorité. »

**☐ Capture 18 (facultative) — Logs d'élection**
- Doit montrer : lignes de log liées à l'élection.
- Commande : `docker logs mongoS 2>&1 | grep -iE "election|transition to"`
- Barème : C « Analyse de l'élection » (comment vous l'avez constaté).
- Phrase : « Les logs confirment que [NOUVEAU PRIMARY] est passé primary à [HEURE]. »

**Schéma d'architecture (obligatoire dans le rapport, 1 pt)** : à produire à partir de `diagrams/architecture-replica-set.md` avec les **vrais** rôles.
