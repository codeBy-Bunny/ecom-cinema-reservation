# ECOM — Application de réservation de cinéma

ECOM est une application web de réservation de places de cinéma, développée en équipe dans le cadre d'un projet universitaire à l'Université Grenoble Alpes.

L'objectif était de réaliser une application complète, depuis la consultation des films jusqu'à la réservation et au paiement des billets, tout en travaillant sur son déploiement, sa fiabilité et ses performances.

## Fonctionnalités

- Consultation des films et des séances disponibles.
- Recherche et filtrage des films avec Elasticsearch.
- Sélection des places et gestion des réservations.
- Paiement en ligne avec Stripe (mode test).
- Gestion des comptes utilisateurs.
- Stockage des affiches de films sur Amazon S3.
- Tests des courriels d'activation avec Mailpit.

## Technologies utilisées

| Domaine | Technologies |
|---|---|
| Frontend | Angular, TypeScript |
| Backend | Java, Spring Boot, JHipster |
| Base de données | PostgreSQL |
| Recherche | Elasticsearch |
| Paiement | Stripe |
| Stockage | Amazon S3 |
| Conteneurisation | Docker, Docker Compose |
| CI/CD | GitLab CI/CD, Maven, Jib, Harbor |
| Infrastructure | Terraform, VMware Aria Automation |
| Tests | JUnit 5, Mockito, Gatling |

## Tests et déploiement

Nous avons mis en place des tests unitaires pour vérifier les principales règles de réservation, ainsi que des tests d'intégration pour contrôler la gestion des accès concurrents et éviter les doubles réservations.

Un pipeline GitLab automatise les tests unitaires, la construction de l'image Docker, sa publication dans Harbor et son déploiement sur une machine virtuelle. Des scénarios Gatling permettent également de mesurer les performances HTTP de l'application.

Terraform a été utilisé pour gérer le provisionnement des machines virtuelles.

## Organisation du projet

Le développement a été réalisé en équipe, avec une organisation en quatre sprints et un suivi des tâches sur Jira.

Ce projet nous a permis de travailler sur une application full-stack, mais aussi sur des problématiques de concurrence, d'intégration continue, d'infrastructure et de tests de performance.

## Contexte

Projet académique réalisé à l'Université Grenoble Alpes, en équipe de quatre étudiants.

Les intégrations externes nécessitent des identifiants et une configuration propres à chaque environnement. Le dépôt ne contient pas de secrets de déploiement.