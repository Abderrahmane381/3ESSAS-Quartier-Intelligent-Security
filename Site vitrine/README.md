# 3ESSAS — Site promotionnel V2

Site vitrine front-end du projet académique et entrepreneurial **3ESSAS — Sécurité Intelligente de quartier**, plateforme SaaS envisagée pour la gestion des parkings résidentiels et la coordination des gardiens.

## Pages

- Accueil : problématique, solution, fonctionnement et rôles.
- Fonctionnalités : les sept fonctions du périmètre MVP.
- Perspectives : sept familles d’IA à étudier et roadmap en cinq phases.
- Projet : vision, périmètre pilote et équipe 3ESSAS-TEAM.
- Contact : préparation d’un e-mail après validation du formulaire.

Le site ne contient ni backend, ni authentification, ni service opérationnel. Le formulaire ne stocke et ne transmet aucune donnée : il ouvre la messagerie du visiteur après confirmation.

## Développement

```sh
bun install
bun run dev
bun run test
```

Stack : TanStack Start, React, TypeScript et Tailwind CSS v4.

## Maquette originale

Le dossier [`maquette/`](./maquette/README.md) contient le projet applicatif fictif original, indépendant du site promotionnel V2 : connexion simulée, tableau de bord, incidents, agents et missions, parking, résidents et cartes, assistant documentaire expérimental. Consultez son README pour l'exécuter et lancer ses tests.
