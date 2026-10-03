# Étape 8 — Écriture directe sur un Secondary

**Objectif.** Montrer qu'un secondaire refuse les écritures.

**Commande.**
```bash
docker exec mongo2 mongosh --quiet --file /scripts/test-write-secondary.js
```
(utiliser un conteneur qui est bien SECONDARY ; vérifier la ligne « primary ? false »)

**Résultat attendu.** « Écriture REFUSÉE », suivie du `codeName` et du `message` renvoyés par MongoDB.
**Ne recopiez pas un message trouvé sur Internet : relevez exactement celui que votre terminal affiche.**

**Capture 08.** La sortie complète, avec le message d'erreur lisible.

**Message d'erreur obtenu :** `[RÉSULTAT RÉEL À AJOUTER]`
**codeName / code :** `[RÉSULTAT RÉEL À AJOUTER]`

**Explication (à adapter).**
« MongoDB refuse l'écriture parce que ce nœud n'est pas le primary. Un seul nœud doit accepter les écritures pour garantir un ordre unique des opérations ; les secondaires ne font que les rejouer. La lecture, elle, est autorisée sur un secondaire parce qu'elle ne modifie rien. »
