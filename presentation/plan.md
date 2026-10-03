# Plan de la présentation (15 min + 5 min de questions)

| Slides | Durée | Orateur | Contenu |
|---|---|---|---|
| 1–4 | ≈ 5 min | **Étudiant 1** | Problème, jeu de réplicas, primary/secondary et circulation des données. **Résultats** : montage Docker, initialisation, réplication vérifiée, écriture refusée sur secondaire |
| 5–8 | ≈ 5 min | **Étudiant 2** | Élection, pourquoi 3 membres/majorité, sharding, architecture du cluster partitionné. **Résultats** : panne du primary, durée d'élection, test avec deux membres arrêtés |
| 9–12 | ≈ 5 min | **Étudiant 3** | Shard key, réplication vs sharding, CAP, conclusion. **Résultats** : retour de l'ancien primary, synthèse des mesures, recommandation |

**Conseils**
- Un schéma par slide, pas de paragraphe. Les schémas viennent de `schemas/` et `diagrams/`.
- Option conseillée pour la démo : une courte vidéo d'écran (1–2 min) de l'arrêt du primary, ou les captures annotées. Une démo en direct est plus risquée.
- Répétez au moins une fois en chronométrant ; chaque membre doit tenir ses 5 minutes.
- Chaque membre doit pouvoir répondre aux questions sur **toute** la présentation (voir `questions-prof.md`).
