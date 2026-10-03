# Schéma — Replica Set à 3 membres

```
                 ÉCRITURES (application)
                          │
                          ▼
                  ┌───────────────┐
                  │    PRIMARY    │   seul nœud qui accepte les écritures
                  │ [À REMPLIR]   │   enregistre chaque opération dans l'oplog
                  └───────┬───────┘
          oplog (copie    │    oplog (copie
          asynchrone)     │    asynchrone)
             ┌────────────┴────────────┐
             ▼                         ▼
     ┌───────────────┐         ┌───────────────┐
     │  SECONDARY 1  │◄───────►│  SECONDARY 2  │
     │ [À REMPLIR]   │ heart-  │ [À REMPLIR]   │
     └───────────────┘ beats   └───────────────┘
        rejoue l'oplog            rejoue l'oplog
        lectures possibles        lectures possibles
```

Tous les membres échangent des **heartbeats** (par défaut toutes les 2 s). Si les secondaires ne reçoivent plus de nouvelles du primary pendant `electionTimeoutMillis` (10 s par défaut), l'un d'eux se porte candidat et une **élection** a lieu. Il faut la **majorité** des votes : 2 sur 3.

## Schéma — Panne et élection

```
 AVANT                       PANNE                         APRÈS
 P ── S ── S           P ✗   S ── S              ex-P ✗ / S ── P'  (S devenu primary)
                       (plus de heartbeats)       2 votes sur 3 = majorité
                                                  │
                                         redémarrage de l'ex-P
                                                  ▼
                                          ex-P revient en SECONDARY
```
> Dans votre rapport, remplacez P, S, P' par les vrais noms (`mongo1`, `mongo2`, `mongo3`) obtenus pendant votre simulation.

## Pourquoi un nombre impair de membres ?
| Membres | Majorité | Pannes tolérées |
|---|---|---|
| 1 | 1 | 0 |
| 2 | 2 | 0 |
| 3 | 2 | 1 |
| 4 | 3 | 1 |
| 5 | 3 | 2 |

Passer de 3 à 4 membres ne tolère pas une panne de plus, mais coûte un serveur de plus. Avec un nombre pair, une partition réseau peut aussi couper le jeu en deux moitiés égales : aucune n'a la majorité, donc aucune n'élit de primary. (MongoDB permet un membre « arbitre » qui vote sans stocker de données, mais ce n'est pas utilisé ici.)
