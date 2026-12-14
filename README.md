# AdminFlow — Application web de simplification des tâches administratives

## Présentation du projet

AdminFlow est une application web de démonstration qui aide une petite entreprise à gérer ses tâches administratives : suivi des tâches, documents, échéances et assistant.

Ce projet a été réalisé en équipe de quatre dans le cadre de notre première année de BTS SIO, option SLAM, à Aurlom.

L'objectif est de concevoir un site web avec plusieurs pages reliées par un menu commun, des fonctionnalités interactives et un affichage adapté aux différentes tailles d'écran.

Les données sont fictives et sauvegardées dans le navigateur. Il n'y a ni serveur ni base de données.

## Technologies utilisées

* HTML5 : structure et contenu des pages
* CSS3 : mise en forme et responsive design
* JavaScript : interactions et fonctionnalités
* localStorage : sauvegarde des données dans le navigateur
* Git : gestion des versions
* GitHub : partage du code et travail collaboratif
* Trello : organisation et suivi des tâches de l'équipe
* Visual Studio Code : environnement de développement

## Présentation des pages

### Page d'accueil — `index.html`
Cette page présente AdminFlow : le problème traité, les fonctionnalités, les avantages et un aperçu interactif de l'outil. Elle donne accès à l'application.

### Tableau de bord — `pages/dashboard.html`
Cette page permet de suivre ses tâches : statistiques et progression, ajout, modification et suppression de tâches, priorités et statuts, recherche et filtres, échéances à venir et tâches en retard.

### Documents — `pages/documents.html`
Cette page propose une bibliothèque de documents avec recherche et filtre par catégorie, ainsi qu'un formulaire pour générer un courrier, un devis ou une facture fictifs.

### Calendrier — `pages/calendar.html`
Cette page affiche un calendrier mensuel avec des événements ajoutés par l'utilisateur et les échéances des tâches du tableau de bord.

### Assistant — `pages/assistant.html`
Cette page propose un assistant simulé qui répond à des mots-clés prédéfinis. Il ne s'appuie pas sur une intelligence artificielle.

## Répartition du travail

**Salma** (cheffe de projet)

* Organisation du projet et suivi de l'avancement
* Navigation commune et calendrier
* Gestion du dépôt GitHub et du README

**Ethem**

* Création et développement de la page d'accueil
* Identité visuelle : couleurs, polices et logo
* Affichage responsive de la page d'accueil

**Lamine**

* Création et développement du tableau de bord et de la gestion des tâches
* Statistiques, filtres, recherche, échéances et tâches en retard
* Sauvegarde des tâches avec localStorage

**Adam**

* Création et développement de la page Documents
* Génération de documents fictifs
* Assistant simulé

### Travail réalisé en commun

* Mise en cohérence des pages et de l'identité visuelle
* Navigation entre les différentes pages
* Tests et corrections
* Utilisation de Git et GitHub pour collaborer et suivre les modifications
* Suivi des tâches de l'équipe avec Trello

## Données partagées

Les pages communiquent entre elles grâce à trois clés de sauvegarde communes dans le navigateur :

* `adminflow_tasks` : les tâches (tableau de bord)
* `adminflow_documents` : les documents
* `adminflow_events` : les événements du calendrier

Le calendrier et l'assistant lisent les tâches du tableau de bord.

## Organisation avec Git et GitHub

La branche `main` contient la version stable du projet. Chaque membre travaille sur sa propre branche (par exemple `feature/dashboard-tasks`) et enregistre ses modifications avec des commits.

Les branches sont ensuite regroupées dans `main` par Pull Requests, après vérification.

## Limites du projet

* Les données restent dans le navigateur de chaque utilisateur : `localStorage` n'est pas une vraie base de données.
* L'assistant est simulé : il répond à des mots-clés, sans intelligence artificielle.
* Il n'y a pas de comptes utilisateurs ni de connexion réelle.

Évolutions possibles : connexion et base de données, génération automatique de documents, intégration d'une intelligence artificielle.

## Comment consulter le site ?

1. Télécharger le projet depuis GitHub.
2. Extraire le dossier si le projet est téléchargé en ZIP.
3. Ouvrir le dossier dans Visual Studio Code.
4. Ouvrir le fichier `index.html` avec Live Server ou dans un navigateur.

## Auteurs

* Salma
* Ethem
* Lamine
* Adam

BTS SIO — Option SLAM
Aurlom — Année scolaire 2026-2027
