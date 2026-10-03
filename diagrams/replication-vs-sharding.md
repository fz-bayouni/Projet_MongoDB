# Diagramme — Réplication vs partitionnement

```mermaid
flowchart LR
  subgraph REP["Réplication : mêmes données copiées"]
    A1["Nœud 1<br/>A B C D"] --- A2["Nœud 2<br/>A B C D"] --- A3["Nœud 3<br/>A B C D"]
  end
  subgraph SHA["Partitionnement : données réparties"]
    B1["Shard 1<br/>A B"] --- B2["Shard 2<br/>C D"]
  end
```
| | Réplication | Partitionnement |
|---|---|---|
| Objectif | Haute disponibilité, redondance | Scalabilité horizontale |
| Données par nœud | Toutes (copie complète) | Une partie |
| Panne d'un nœud | Tolérée (élection) | Tolérée seulement si le shard est lui-même répliqué |
| Capacité totale | Celle d'un nœud | Somme des shards |
