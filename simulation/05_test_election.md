# Étapes 9 à 12 — Arrêt du Primary, élection, nouveau Primary, vérification des données

**C'est l'étape la plus importante du projet (2 points). Faites-la calmement, avec deux terminaux.**

## Préparation (étape 9)

1. Relevez le primary actuel : `docker exec mongo1 mongosh --quiet --file /scripts/check-status.js`.
   **Capture 09** : l'état avant panne. Primary avant panne : `[À REMPLIR]`.
2. **Terminal B** — choisissez un conteneur qui **restera en vie** (un secondaire) et lancez l'observateur :
   ```bash
   docker exec mongo2 mongosh --quiet --file /scripts/watch-election.js
   ```
   Laissez-le tourner (il observe pendant 120 s maximum).

## Arrêt du primary (étape 9, suite)

**Terminal A** — remplacez `mongoX` par le primary relevé :
```bash
date -u +%T.%3N ; docker stop mongoX ; date -u +%T.%3N
```
PowerShell : `(Get-Date).ToUniversalTime().ToString("HH:mm:ss.fff"); docker stop mongoX; (Get-Date).ToUniversalTime().ToString("HH:mm:ss.fff")`

**Capture 10.** Le terminal A avec la commande et les deux heures.
**Heure d'arrêt (juste avant `docker stop`) :** `[À REMPLIR APRÈS LA SIMULATION]`

## Observation de l'élection (étape 10)

Regardez le terminal B : chaque changement d'état est horodaté en UTC.

**Capture 11.** Le terminal B, depuis l'état stable jusqu'à la ligne « NOUVEAU PRIMARY ».

**Ce que vous devez relever.**
| Élément | Valeur |
|---|---|
| Primary avant panne | `[À REMPLIR]` |
| Heure d'arrêt (UTC) | `[À REMPLIR]` |
| Heure à laquelle le script voit le primary perdu | `[À REMPLIR]` |
| Heure du nouveau primary (UTC) | `[À REMPLIR]` |
| Temps d'élection (nouveau primary − arrêt) | `[À REMPLIR]` |
| Nouveau primary | `[À REMPLIR]` |

**Pour confirmer dans les logs** (complément utile pour l'analyse) :
```bash
docker logs mongo2 2>&1 | grep -iE "election|transition to"
```
(PowerShell : `docker logs mongo2 2>&1 | Select-String -Pattern "election|transition to"`)
**Capture 18 (facultative).** Les lignes d'élection dans les logs.

> **Attention à ce que vous mesurez.** `docker stop` envoie un arrêt « propre » : MongoDB peut abandonner volontairement son rôle de primary, ce qui peut rendre l'élection plus rapide qu'un vrai crash. Pour simuler un crash brutal, utilisez `docker kill mongoX` (après avoir redémarré l'instance). **Si vous testez les deux, comparez les durées dans le rapport** : c'est une bonne analyse. Ne présentez jamais une durée que vous n'avez pas mesurée.

## Étape 11 — Identifier le nouveau Primary

```bash
docker exec mongo2 mongosh --quiet --file /scripts/check-status.js
```
(utiliser un des deux conteneurs encore en vie)

**Capture 12.** Le tableau des membres : un nouveau PRIMARY, un SECONDARY, et l'ancien primary signalé comme injoignable (`health: 0`).

**Explication (à adapter).**
« Après l'arrêt de **[ANCIEN PRIMARY]**, les deux membres restants forment une majorité (2 sur 3). Le délai sans heartbeat du primary a déclenché une élection : **[NOUVEAU PRIMARY]** a obtenu la majorité des votes et est devenu primary en **[DURÉE]**. »

## Étape 12 — Vérifier que les données sont toujours accessibles et que les écritures marchent

*(Adaptez la liste des membres de l'URI : mettez uniquement les deux membres encore en vie, ici `mongo2` et `mongo3` si `mongo1` était le primary arrêté.)*

```bash
docker exec mongo2 mongosh "mongodb://mongo2:27017,mongo3:27017/?replicaSet=rs0" --quiet --eval "const o=db.getSiblingDB('ecommerce').orders; print('Total :', o.countDocuments()); o.insertOne({orderId:'ORD013',customerId:'CUS007',productId:'PRD101',product:'Laptop',quantity:1,price:8500,currency:'MAD',status:'paid',createdAt:new Date()}); print('Total après insertion :', o.countDocuments())"
```

**Résultat attendu.** Total : 12, puis 13 après l'insertion (on ne peut pas se fier à ceci avant de l'avoir vu).

**Capture 13.** La sortie de cette commande.

**Explication (à adapter).**
« Les 12 commandes sont toujours accessibles et une nouvelle écriture est acceptée par le nouveau primary : le service n'a pas été interrompu au-delà de la durée de l'élection. C'est la preuve de la haute disponibilité apportée par le jeu de réplicas. »
