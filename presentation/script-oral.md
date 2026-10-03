# Script oral — 15 minutes (3 × ≈ 5 min)

> Texte parlé, à lire à voix haute, puis à reformuler avec vos mots. Les [À REMPLIR] se remplissent avec vos vrais résultats. Chronométrez-vous : ≈ 130 mots/minute.
>
> **Durée.** Le texte parlé fait environ 1 300 mots, soit ≈ 10 minutes. Les ≈ 5 minutes restantes sont à consacrer à **commenter vos captures ou la vidéo de la simulation** (surtout slides 4, 5 et 6). Si vous êtes trop longs ou trop courts à la répétition, ajustez cette partie.

---
## ÉTUDIANT 1 — Slides 1 à 4 (≈ 5 min)

**Slide 1.**
Bonjour à tous. Nous sommes [NOM 1], [NOM 2] et [NOM 3]. Aujourd'hui, on vous présente notre projet de MongoDB : la réplication et le partitionnement, appliqués à une boutique en ligne. Je commence par le problème et la réplication, [NOM 2] enchaînera avec l'élection et le partitionnement, et [NOM 3] finira avec la clé de partitionnement, le théorème CAP et notre recommandation.

**Slide 2.**
Imaginez une boutique en ligne qui grandit vite, avec une seule base MongoDB sur un seul serveur. Premier problème : si ce serveur tombe, le site est inaccessible et on peut perdre des commandes. Deuxième problème : un seul serveur a une capacité limitée, et avec plus de clients, il finira par ne plus suivre. MongoDB répond à ces deux problèmes avec deux outils différents : la réplication contre les pannes, et le partitionnement contre la croissance. On va voir les deux.

**Slide 3.**
Commençons par la réplication. Un jeu de réplicas, c'est un groupe de serveurs MongoDB qui contiennent les mêmes données. Un membre est le primary, les autres sont des secondaires. Pour notre projet, on a monté un jeu de réplicas de trois membres avec Docker : trois conteneurs, mongo1, mongo2 et mongo3, sur un réseau Docker commun, que l'on a ouverts sur les ports 27017, 27018 et 27019. On les a lancés avec `docker compose up`, vérifié qu'ils répondaient, puis on a initialisé le jeu de réplicas, qu'on a appelé rs0, avec `rs.initiate`. Résultat : le primary est [À REMPLIR], et les deux autres sont des secondaires. On a vérifié aussi la configuration : chaque membre a un vote, donc trois votes en tout.

**Slide 4.**
Comment les données circulent ? Toutes les écritures passent par le primary. Il les note dans un journal qu'on appelle l'oplog. Les secondaires lisent ce journal et rejouent les mêmes opérations dans le même ordre. C'est asynchrone : un secondaire peut avoir un très léger retard.
On l'a testé. On a inséré douze commandes de la plateforme sur le primary, avec des champs comme orderId, customerId, product, price et status. Ensuite, on s'est connecté à un secondaire, [NOM], et on a retrouvé les douze commandes. [Montrer la capture 07.]
Deuxième test : on a essayé d'écrire directement sur ce secondaire. MongoDB a refusé et nous a renvoyé : [À REMPLIR : message exact]. C'est normal : un seul nœud accepte les écritures, pour garder un ordre unique et éviter que les copies divergent. En revanche, la lecture est autorisée, puisqu'elle ne change rien. Je passe la parole à [NOM 2].

---
## ÉTUDIANT 2 — Slides 5 à 8 (≈ 5 min)

**Slide 5.**
Merci [NOM 1]. Maintenant la question importante : que se passe-t-il si le primary tombe ? Tous les membres s'envoient des signaux, des heartbeats, toutes les deux secondes. Si les secondaires n'ont plus de nouvelles du primary pendant un certain délai, par défaut dix secondes, l'un d'eux se présente comme candidat. Il demande leur vote aux autres, et s'il obtient la majorité, il devient le nouveau primary. C'est ce qu'on appelle l'élection.
On l'a testé. Dans un terminal, on observait l'état du jeu de réplicas avec un petit script qui note l'heure de chaque changement. Dans l'autre, on a arrêté le primary, [ANCIEN PRIMARY], à [HEURE]. Le nouveau primary, [NOUVEAU PRIMARY], est apparu à [HEURE]. L'élection a donc pris [DURÉE]. [Commenter : proche des dix secondes par défaut ? plus court à cause d'un arrêt propre ?] Pendant ce temps, il n'y a pas de primary, donc pas d'écriture possible. Ensuite, on a vérifié que nos douze commandes étaient toujours là, et on a pu insérer une nouvelle commande : le service a continué.

**Slide 6.**
Pourquoi trois membres, et pourquoi toujours un nombre impair ? Parce qu'il faut la majorité des votes. Avec trois membres, la majorité, c'est deux, donc on supporte la panne d'un membre. Avec quatre membres, la majorité devient trois : on supporte toujours une seule panne, mais on a payé un serveur de plus. Et avec un nombre pair, une coupure réseau peut séparer le groupe en deux moitiés égales : personne n'a la majorité.
On a même testé le pire cas : on a arrêté deux membres sur trois. Résultat : [À REMPLIR : état du survivant, message d'erreur]. Le dernier membre n'a pas de majorité : plus de primary, donc plus d'écriture. MongoDB préfère s'arrêter d'écrire plutôt que de risquer deux primaires incohérents.

**Slide 7.**
Passons au deuxième sujet : le partitionnement, ou sharding. Ici, on ne copie pas les données : on les répartit. Une grosse collection, comme nos commandes, est découpée, et chaque morceau est stocké sur un serveur différent, qu'on appelle un shard. L'objectif n'est pas la panne, c'est la taille : on ajoute des serveurs pour absorber plus de données et plus d'écritures. En interne, les données sont divisées en chunks, et un balancer les déplace pour que les shards restent équilibrés.

**Slide 8.**
Un cluster partitionné a trois composants. Les shards, qui stockent les données : en production, chaque shard est lui-même un jeu de réplicas. Les serveurs de configuration, qui stockent la carte : quelle plage de données est sur quel shard. Et mongos, le routeur : l'application ne parle qu'à lui. Quand une requête contient la clé de partitionnement, mongos sait quel shard interroger : c'est une requête ciblée. Sinon, il interroge tous les shards et fusionne les résultats : c'est du scatter-gather, plus coûteux. Précision : cette partie, on l'a traitée à l'écrit, comme le sujet le demande. [NOM 3] va maintenant expliquer comment choisir la clé.

---
## ÉTUDIANT 3 — Slides 9 à 12 (≈ 5 min)

**Slide 9.**
Merci [NOM 2]. La clé de partitionnement, c'est le champ qui décide dans quel shard va chaque document. C'est le choix le plus important du sharding. Une bonne clé a beaucoup de valeurs différentes, aucune valeur trop fréquente, et ne croît pas toujours dans le même sens.
Pour nos commandes, on a comparé quatre candidats. `createdAt` : mauvais, car chaque nouvelle commande a une date plus récente, donc toutes les écritures vont au même shard : c'est un hotspot. `orderId` : bien en haché, mais les requêtes par client ne sont pas ciblées. `productId` : peu de valeurs et des produits très populaires, donc déséquilibré. Notre choix : `customerId` haché. Les écritures se répartissent bien, et l'historique d'un client reste une requête ciblée sur un seul shard.

**Slide 10.**
Un point essentiel : réplication et partitionnement ne répondent pas au même besoin. La réplication, c'est la disponibilité : chaque membre a toutes les données. Le partitionnement, c'est la capacité : chaque shard n'a qu'une partie des données. Ce ne sont pas des alternatives : on les combine. Dans un cluster partitionné, chaque shard est un jeu de réplicas. Côté simulation, on a redémarré l'ancien primary. Résultat : il est revenu comme [RÔLE OBSERVÉ] et il a rattrapé les données manquantes en lisant l'oplog du nouveau primary. Il n'a pas repris le rôle de primary tout seul.

**Slide 11.**
Le théorème CAP dit que, pendant une partition réseau, un système distribué doit choisir entre la cohérence et la disponibilité. On entend souvent « MongoDB est CP », mais c'est un peu plus subtil. Pour les écritures, MongoDB privilégie la cohérence : sans majorité, pas de primary, pas d'écriture, comme on l'a vu avec nos deux membres arrêtés. Mais ça se règle : avec un write concern majority, on est sûr que l'écriture survit à une élection ; avec une lecture sur un secondaire, on gagne en disponibilité mais on accepte de lire une donnée un peu en retard.

**Slide 12.**
Pour conclure. Dans notre simulation, [À REMPLIR : synthèse chiffrée réelle : élection en X secondes, données conservées, retour en secondaire, comportement avec deux membres arrêtés]. Notre recommandation pour la plateforme : d'abord, un jeu de réplicas de trois membres, tout de suite, pour supprimer le point de défaillance unique. Ensuite, quand le volume le justifie, un cluster partitionné avec `customerId` haché, où chaque shard reste un jeu de réplicas. Merci de votre attention, nous sommes prêts pour vos questions.
