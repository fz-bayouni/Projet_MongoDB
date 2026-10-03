# Étape 15 — Deux membres sur trois indisponibles

**Objectif.** Répondre expérimentalement à la question 1 du sujet : le jeu de réplicas peut-il encore accepter des écritures quand 2 membres sur 3 sont indisponibles ?

> À faire **après** le redémarrage complet de l'étape 14 (les trois membres doivent être en vie et un primary doit exister).

## Commandes

1. Identifier le primary (`check-status.js`). Notez-le : `[À REMPLIR]`.
2. Arrêter les **deux secondaires** (remplacer `mongoA` et `mongoB`) :
   ```bash
   docker stop mongoA mongoB
   ```
3. Attendre environ 15 à 30 secondes, puis observer l'état du seul survivant (`mongoP`) :
   ```bash
   docker exec mongoP mongosh --quiet --file /scripts/check-status.js
   ```
   **Capture 16.** L'état du survivant et des membres injoignables.
4. Tenter une écriture sur le survivant :
   ```bash
   docker exec mongoP mongosh --quiet --file /scripts/test-write-secondary.js
   ```
   **Capture 17.** Le résultat de la tentative d'écriture.
5. Tenter une lecture sur le survivant (avec `check-replication.js`) : résultat `[RÉSULTAT RÉEL À AJOUTER]`.
6. Remettre l'environnement en état : `docker start mongoA mongoB`, puis vérifier avec `check-status.js`.

## Résultats à relever (ne pas deviner)
| Élément | Résultat |
|---|---|
| État du survivant après 30 s | `[À REMPLIR]` |
| Un primary existe-t-il ? | `[À REMPLIR]` |
| Écriture acceptée ? Message d'erreur | `[RÉSULTAT RÉEL À AJOUTER]` |
| Lecture possible ? | `[RÉSULTAT RÉEL À AJOUTER]` |

## Ce que dit la théorie (à confronter avec votre résultat)
Un primary ne reste primary que s'il voit la **majorité** des membres votants (2 sur 3). Avec 1 membre sur 3, aucune majorité n'est possible : le survivant ne peut pas être élu, et un primary qui perd la majorité abandonne son rôle. Il n'y a alors plus de primary, donc plus d'écriture. Les lectures restent possibles sur un nœud avec une read preference qui l'autorise. Si votre observation diffère, expliquez pourquoi dans le rapport.

**Explication (à adapter).**
« Avec deux membres sur trois indisponibles, le dernier membre ne peut pas obtenir la majorité (2 votes sur 3). Il reste ou redevient secondaire et refuse les écritures : MongoDB préfère interrompre les écritures plutôt que risquer deux primaires qui accepteraient des écritures contradictoires. »
