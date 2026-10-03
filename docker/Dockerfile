# Image MongoDB utilisée pour les 3 membres du Replica Set.
# Les scripts sont copiés dans l'image ET montés en volume par docker-compose.yml
# (le volume permet de modifier un script sans reconstruire l'image).
FROM mongo:7
LABEL project="M201 - Réplication et partitionnement MongoDB"
COPY scripts /scripts
