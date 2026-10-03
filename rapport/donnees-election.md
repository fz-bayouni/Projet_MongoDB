# Fiche de mesures — Élection (à remplir PENDANT la simulation)

> Toutes les heures en **UTC**, avec les millisecondes. Ne remplissez que ce que vous avez vraiment observé.

## Essai 1 — arrêt propre (`docker stop`)
| Élément | Valeur |
|---|---|
| Primary avant panne | [À REMPLIR] |
| Secondaires avant panne | [À REMPLIR] |
| Heure juste avant `docker stop` | [À REMPLIR] |
| Heure de retour de `docker stop` | [À REMPLIR] |
| Heure « primary perdu » (watch-election.js) | [À REMPLIR] |
| Heure « nouveau primary » (watch-election.js) | [À REMPLIR] |
| Nouveau primary | [À REMPLIR] |
| Temps d'élection (heure nouveau primary − heure d'arrêt) | [À REMPLIR] |
| Raison de l'élection (`lastElectionReason`) | [À REMPLIR] |
| Données accessibles après élection ? | [À REMPLIR] |
| Nouvelle écriture acceptée ? | [À REMPLIR] |

## Essai 2 (facultatif) — arrêt brutal (`docker kill`)
| Élément | Valeur |
|---|---|
| Heure juste avant `docker kill` | [À REMPLIR] |
| Heure nouveau primary | [À REMPLIR] |
| Temps d'élection | [À REMPLIR] |
| Remarque (comparaison avec l'essai 1) | [À REMPLIR] |

## Retour de l'ancien primary
| Élément | Valeur |
|---|---|
| Heure de `docker start` | [À REMPLIR] |
| État 10-20 s après | [À REMPLIR] |
| État final | [À REMPLIR] |
| Données visibles sur lui | [À REMPLIR] |

## Extraits de logs (facultatif)
```
[COLLER ICI LES LIGNES RÉELLES DE docker logs ... | grep -iE "election|transition to"]
```

## Calcul
Temps d'élection = heure du nouveau primary − heure de l'arrêt = [À REMPLIR] s.
Rappel : `electionTimeoutMillis` = [valeur lue dans rs.conf()] ms. Comparez votre durée à cette valeur dans l'analyse.
