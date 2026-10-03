# Diagramme — Cluster partitionné

```mermaid
flowchart TB
  APP[Application] --> R[mongos : routeur]
  R --> CFG[("Config servers<br/>replica set de 3")]
  R --> S1[("Shard A<br/>replica set")]
  R --> S2[("Shard B<br/>replica set")]
  R --> S3[("Shard C<br/>replica set")]
```
