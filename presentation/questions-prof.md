# Questions possibles du professeur (réponses courtes à adapter)

**1. Pourquoi 3 membres ?**
C'est le minimum qui tolère une panne : la majorité est de 2 sur 3. Un seul membre tombé, il en reste deux pour élire un primary.

**2. Pourquoi pas 2 ?**
Avec 2 membres, la majorité est de 2 : si l'un tombe, l'autre ne peut plus être élu. On a deux serveurs mais aucune tolérance aux pannes.

**3. Que se passe-t-il si 2 membres sur 3 tombent ?**
Le membre restant n'a pas la majorité : il ne peut pas être primary (ou abandonne ce rôle). Plus d'écritures. Les lectures restent possibles sur lui selon la read preference. Notre test : [RÉSULTAT RÉEL].

**4. Pourquoi le secondaire refuse-t-il les écritures ?**
Un seul primary impose un ordre unique aux écritures ; le secondaire ne fait que rejouer l'oplog. Écrire sur lui ferait diverger les copies.

**5. Pourquoi les lectures sont-elles possibles sur un secondaire ?**
Elles ne modifient pas les données. Mais la donnée peut avoir un léger retard : cohérence à terme.

**6. Que se passe-t-il quand le primary tombe ?**
Plus de heartbeats → après `electionTimeoutMillis` un secondaire se porte candidat → avec la majorité des votes il devient primary. Pendant ce temps, pas d'écriture. Durée observée : [RÉSULTAT RÉEL].

**7. Comment choisir une shard key ?**
Cardinalité élevée, fréquence faible, pas monotone, alignée avec les requêtes fréquentes. Pour `orders` : `customerId` haché.

**8. Pourquoi `createdAt` peut-il être problématique ?**
Il croît avec le temps : en partitionnement par plage, toutes les nouvelles écritures vont dans le dernier chunk, donc sur un seul shard (hotspot).

**9. Quelle différence entre réplication et sharding ?**
Réplication : mêmes données copiées → disponibilité. Sharding : données réparties → scalabilité.

**10. Peut-on utiliser les deux ensemble ?**
Oui, c'est le standard : chaque shard est un replica set, les config servers aussi.

**11. Qu'est-ce que CAP ?**
Pendant une partition réseau, un système distribué ne peut pas garantir à la fois cohérence et disponibilité. MongoDB privilégie la cohérence des écritures, mais le niveau est réglable (write/read concern, read preference).

**12. Quel est le rôle de `mongos` ?**
Routeur : reçoit les requêtes des applications, consulte les métadonnées et les envoie au(x) bon(s) shard(s), puis fusionne les résultats.

**13. Quel est le rôle des config servers ?**
Ils stockent les métadonnées du cluster : quelle plage de la shard key est sur quel shard. Ils forment un replica set.

**14. Qu'est-ce qu'un quorum ?**
Le nombre minimal de membres (la majorité des votants) qui doivent être joignables pour qu'une élection aboutisse : ⌊n/2⌋ + 1.

**15. Pourquoi la haute disponibilité est-elle importante pour notre plateforme ?**
Chaque minute d'indisponibilité = ventes perdues, commandes perdues, perte de confiance. La bascule automatique réduit l'interruption à la durée d'une élection.

**16. Qu'est-ce que l'oplog ?**
Journal (collection plafonnée) des opérations d'écriture du primary, que les secondaires lisent et rejouent.

**17. Qu'est-ce qu'un rollback ?**
Si un primary a accepté des écritures non répliquées avant de tomber, elles sont annulées à son retour. `w: "majority"` évite ce risque.

**18. Pourquoi l'ancien primary n'a-t-il pas repris son rôle ?**
Un primary légitime existe déjà. Il revient en secondaire et rattrape les données. (Vérifier avec votre observation : [RÉSULTAT RÉEL].)

**19. Peut-on lire sur un secondaire en production ?**
Oui, pour soulager le primary, si l'on accepte un léger retard (read preference `secondary`/`secondaryPreferred`).

**20. Pourquoi ne pas partitionner tout de suite ?**
Complexité (config servers, mongos, choix de clé). La réplication règle d'abord le problème le plus urgent : la panne.
