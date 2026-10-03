# Diagramme — Architecture montée (à reproduire en image pour le rapport)

```mermaid
flowchart LR
  subgraph docker["Réseau Docker : mongo-net"]
    M1["mongo1<br/>port hôte 27017<br/>Rôle : [À REMPLIR]"]
    M2["mongo2<br/>port hôte 27018<br/>Rôle : [À REMPLIR]"]
    M3["mongo3<br/>port hôte 27019<br/>Rôle : [À REMPLIR]"]
  end
  APP["Client (mongosh via docker exec)"] -->|écritures| M1
  M1 -- "oplog" --> M2
  M1 -- "oplog" --> M3
  M2 <-- "heartbeats" --> M3
```
> Remplacez les rôles par ceux obtenus. Mermaid s'affiche dans GitHub, VS Code (extension Markdown Preview Mermaid) ou sur https://mermaid.live (export PNG). Pour le rapport final, un schéma refait dans draw.io/PowerPoint avec les vrais rôles est aussi bien.
