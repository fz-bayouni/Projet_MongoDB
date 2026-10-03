# Répartition du travail (3 membres)

Principe : chacun **pilote** une partie, mais **participe aux trois livrables** (simulation, rapport, présentation). Personne n'a uniquement « Docker », « le rapport » ou « les slides ». Chacun doit pouvoir expliquer l'ensemble du projet.

| | Membre 1 : [NOM] | Membre 2 : [NOM] | Membre 3 : [NOM] |
|---|---|---|---|
| **Simulation (pilote)** | Étapes 1-8 : lancement, initialisation, vérification, insertion, réplication, écriture refusée | Étapes 9-12 : arrêt du primary, mesure de l'élection, nouveau primary, données | Étapes 13-15 : redémarrage, retour en secondaire, test de deux membres arrêtés |
| **Simulation (participation)** | Relit les mesures d'élection et relance une fois la panne | Exécute lui-même les étapes 6-7 | Exécute lui-même les étapes 3-5 et 9 (arrêt) |
| **Rapport (rédaction)** | Intro, sections 1-5 (+ environnement) | Sections 6-7, 8 (partitionnement), question 1 | Sections 9-11, 12 (questions 2-4), 13, conclusion, sources |
| **Rapport (participation)** | Relit sections 6-8 | Relit sections 9-11 | Relit sections 1-5 |
| **Schémas** | Architecture montée (rôles réels) | Schéma de l'élection | Schéma du cluster partitionné |
| **Présentation** | Slides 1-4 | Slides 5-8 | Slides 9-12 |
| **Résultats présentés** | Montage, réplication, écriture refusée | Panne, durée d'élection, deux membres arrêtés | Retour de l'ancien primary, synthèse des mesures |
| **Concepts présentés** | Replica set, oplog, primary/secondary | Élection, majorité, sharding, architecture | Shard key, réplication vs sharding, CAP, recommandation |

## Règles
- **Une seule machine « officielle »** pour la simulation et les captures ; les trois membres s'y relaient aux commandes (celui qui pilote tape, les autres observent et notent).
- Chaque membre **refait au moins une fois** les étapes de sa partie seul sur sa machine pour être capable de les expliquer.
- **Relecture croisée** du rapport avant remise (voir « participation »).
- **Répétition** de la présentation au moins une fois, chronométrée.
- Tous les noms apparaissent en première page du rapport.

## Planning conseillé
| Étape | Qui | Quand |
|---|---|---|
| Essai à blanc de la simulation (sans captures) | Les 3 | Jour 1 |
| Simulation officielle + captures + fiche de mesures | Les 3 | Jour 2 |
| Rédaction du rapport + insertion des captures | Chacun sa partie | Jours 2-3 |
| Relecture croisée + schémas finaux | Les 3 | Jour 4 |
| Slides + répétition chronométrée | Les 3 | Jours 4-5 |
