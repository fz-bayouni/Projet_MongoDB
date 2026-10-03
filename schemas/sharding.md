# Schéma — Cluster partitionné (sharded cluster)

```
         Application
              │
              ▼
        ┌───────────┐         ┌──────────────────────────┐
        │  mongos   │────────►│ Config servers (CSRS)    │
        │ (routeur) │ lit les │ replica set de 3 membres │
        └─────┬─────┘ métadon-│ : quelle plage de la clé  │
              │       nées    │   est sur quel shard      │
     ┌────────┼────────┐      └──────────────────────────┘
     ▼        ▼        ▼
 ┌────────┐┌────────┐┌────────┐
 │Shard A ││Shard B ││Shard C │   chaque shard = un replica set (P + S + S)
 │ P S S  ││ P S S  ││ P S S  │   → partitionnement + haute disponibilité
 └────────┘└────────┘└────────┘
```

- **Shard** : un sous-ensemble des données (en production, un replica set).
- **Config servers** : stockent les métadonnées du cluster (répartition des chunks).
- **mongos** : point d'entrée des applications ; il route chaque requête vers le(s) bon(s) shard(s).
- **Shard key** : champ(s) du document qui détermine(nt) le shard où il est stocké. Les données sont découpées en **chunks** que le **balancer** déplace entre shards pour équilibrer la charge.

## Requêtes ciblées et scatter-gather
- Requête contenant la shard key (`{customerId: "CUS001"}`) → `mongos` sait quel shard contacter : **requête ciblée**.
- Requête sans la shard key (`{status: "pending"}`) → `mongos` interroge **tous** les shards et fusionne les résultats : **scatter-gather**, plus coûteux.

## Shard key : ranged ou hashed
| | Ranged | Hashed |
|---|---|---|
| Principe | plages de valeurs contiguës | hachage de la valeur |
| Requêtes par plage | efficaces (ciblées) | non ciblées (scatter-gather) |
| Écritures sur valeur croissante | risque de **hotspot** (tout va au dernier chunk) | réparties uniformément |
| Égalité sur la clé | ciblée | ciblée |
