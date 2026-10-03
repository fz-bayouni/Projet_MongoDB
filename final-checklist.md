# Checklist finale (alignée sur le barème — 20 points)

## A — Présentation des concepts (6 points) — 15 min + 5 min de questions
**Exactitude des notions (3 pts)**
- ☐ Jeu de réplicas : primary, secondaire, circulation des données (oplog)
- ☐ Élection : ce qui se passe quand le primary tombe
- ☐ Pourquoi un nombre impair de membres (majorité)
- ☐ Partitionnement : répartition d'une collection sur plusieurs serveurs
- ☐ Clé de partitionnement : rôle et conséquences d'un mauvais choix
- ☐ Architecture d'un cluster partitionné : shards, config servers, mongos
- ☐ Lien avec CAP : quel compromis MongoDB retient, et pourquoi

**Clarté des explications et des schémas (2 pts)**
- ☐ Support sobre : schémas clairs, pas de texte dense
- ☐ Un schéma par notion importante
- ☐ L'auditoire peut comprendre sans avoir étudié avant

**Participation de chaque membre (1 pt)**
- ☐ Les 3 membres parlent ; chacun ≈ 5 minutes
- ☐ Chacun prépare les questions sur l'ensemble du sujet
- ☐ Répétition chronométrée faite

## B — Simulation technique (8 points)
- ☐ **Jeu de réplicas fonctionnel à 3 membres (2 pts)** : 3 instances lancées, répondent, configurées, configuration vérifiée
- ☐ **Vérification de la réplication (2 pts)** : insertion sur le primary, documents visibles sur un secondaire
- ☐ **Arrêt du primaire et observation de l'élection (2 pts)** : primary arrêté ; heure d'arrêt notée ; élection observée ; nouveau primary identifié ; données toujours accessibles
- ☐ **Redémarrage et retour en secondaire (1 pt)** : ancien primary redémarré ; rôle observé
- ☐ **Écriture refusée sur un secondaire (1 pt)** : message relevé tel quel

## C — Compte rendu (6 points) — 8 à 12 pages, remis avec le support
- ☐ **Étapes documentées avec captures commentées (2 pts)** : pour chaque étape : commande + capture lisible + explication avec vos mots
- ☐ **Schéma de l'architecture montée (1 pt)** : 3 instances et leurs rôles réels
- ☐ **Analyse de l'élection (1 pt)** : durée, instance élue, comment constaté
- ☐ **Partie sur le partitionnement (1,5 pt)** : principe, architecture, choix de clé pour la plateforme
- ☐ **Recommandation finale et sources (0,5 pt)**

**Contenu obligatoire du rapport**
- ☐ 8 à 12 pages ; trois noms en première page
- ☐ Introduction (besoin + solution retenue)
- ☐ Les 4 questions ont une réponse explicite : ☐ Q1 (2 membres indisponibles) ☐ Q2 (écriture refusée / lecture possible) ☐ Q3 (clé de partitionnement, clé à éviter) ☐ Q4 (réplication vs partitionnement, usage conjoint)
- ☐ Conclusion avec recommandation
- ☐ Sources consultées (liens vérifiés)

## Avant la remise
- ☐ Plus aucun `[À REMPLIR]`, `[CAPTURE…]`, `[RÉSULTAT RÉEL…]` dans le rapport et les slides
- ☐ Les chiffres du rapport = ceux de la fiche `rapport/donnees-election.md` = ceux des captures
- ☐ Tout le texte est relu et reformulé avec vos propres mots
- ☐ Un seul dossier rendu, avec le support de présentation
