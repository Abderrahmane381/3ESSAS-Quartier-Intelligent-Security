export const problems = [
  {
    title: "Des places difficiles à suivre",
    description: "L’état du stationnement peut manquer de lisibilité lorsqu’il repose sur des notes ou des échanges dispersés.",
  },
  {
    title: "Des informations fragmentées",
    description: "Planning, missions et incidents peuvent être répartis entre plusieurs supports, sans vue d’ensemble commune.",
  },
  {
    title: "Une coordination manuelle",
    description: "La transmission des consignes et des demandes entre gestionnaire et gardiens demande du temps et de la rigueur.",
  },
  {
    title: "Des interventions peu tracées",
    description: "Sans historique partagé, le suivi des actions réalisées et de leur résolution devient plus complexe.",
  },
  {
    title: "Des missions à consolider",
    description: "Les affectations et les demandes des gardiens nécessitent un circuit de validation clair et visible par chacun.",
  },
  {
    title: "Une supervision à reconstruire",
    description: "Obtenir une vision globale des opérations peut exiger de rapprocher manuellement plusieurs sources.",
  },
];

export const features = [
  {
    id: "parking",
    title: "Gestion du parking",
    description: "Structurez le parking en zones et en places pour disposer d’un référentiel commun, adapté au site pilote.",
    detail: "Zones, places et organisation du site",
  },
  {
    id: "places",
    title: "Suivi des places",
    description: "Visualisez les états libre, occupée et indisponible. Chaque changement est effectué manuellement par un utilisateur autorisé.",
    detail: "Mise à jour manuelle, sans capteur",
  },
  {
    id: "pointage",
    title: "Pointage QR",
    description: "Enregistrez le début et la fin de service grâce à un QR code fixe installé dans le parking, après authentification du gardien.",
    detail: "Un QR fixe, un gardien authentifié",
  },
  {
    id: "gardiens",
    title: "Gestion des gardiens",
    description: "Rassemblez les profils, les rôles et les affectations pour clarifier l’organisation des équipes sur le terrain.",
    detail: "Profils, rôles et affectations",
  },
  {
    id: "missions",
    title: "Missions hybrides",
    description: "Créez des missions côté gestionnaire et recevez les demandes des gardiens, avec un circuit de validation explicite.",
    detail: "Création, demande et validation",
  },
  {
    id: "incidents",
    title: "Gestion des incidents",
    description: "Déclarez un incident, affectez son traitement et suivez son évolution dans un historique partagé.",
    detail: "Déclaration, affectation et suivi",
  },
  {
    id: "dashboard",
    title: "Tableau de bord",
    description: "Retrouvez une vue synthétique des opérations et de leur historique pour orienter la supervision quotidienne.",
    detail: "Vue d’ensemble et historique",
  },
] as const;

export const steps = [
  {
    title: "Configurer",
    description: "Le gestionnaire structure le parking, ses zones et ses places dans un référentiel commun.",
    audience: "Gestionnaire",
  },
  {
    title: "Pointer",
    description: "Après authentification, le gardien enregistre son service avec le QR code fixe du parking.",
    audience: "Gardien",
  },
  {
    title: "Agir sur le terrain",
    description: "Le gardien met à jour les places, réalise ses missions et signale les incidents rencontrés.",
    audience: "Gardien",
  },
  {
    title: "Superviser",
    description: "Le gestionnaire consulte les activités, valide les demandes et suit les opérations depuis son tableau de bord.",
    audience: "Gestionnaire",
  },
] as const;

export const roles = [
  {
    name: "Gestionnaire de parking",
    intro: "Une vision centralisée pour organiser et superviser le site.",
    abilities: [
      "Supervision générale et indicateurs",
      "Gestion des gardiens et affectations",
      "Création et attribution des missions",
      "Validation des demandes",
      "Suivi des incidents",
    ],
  },
  {
    name: "Gardien",
    intro: "Un espace dédié pour les actions du service et du terrain.",
    abilities: [
      "Pointage de début et fin de service",
      "Consultation des missions",
      "Mise à jour manuelle des places",
      "Soumission de demandes de mission",
      "Déclaration des incidents",
    ],
  },
] as const;

export const aiFamilies = [
  {
    name: "IA neuro-symbolique",
    description: "Étudier l’association de règles métier explicites et de méthodes d’apprentissage pour raisonner sur les opérations.",
  },
  {
    name: "IA conversationnelle",
    description: "Explorer un accès en langage naturel aux procédures et aux informations autorisées de la plateforme.",
  },
  {
    name: "IA agentique",
    description: "Évaluer des scénarios d’assistance à l’orchestration de tâches, toujours encadrés par une validation humaine.",
  },
  {
    name: "IA diagnostique",
    description: "Analyser des signaux et des historiques pour aider à comprendre l’origine possible d’une situation.",
  },
  {
    name: "IA prédictive",
    description: "Étudier, à terme, des tendances à partir de données suffisantes sans en faire une capacité du MVP.",
  },
  {
    name: "IA d’optimisation",
    description: "Explorer l’amélioration de l’affectation des ressources et de l’organisation des missions selon des contraintes données.",
  },
  {
    name: "IA d’aide à la décision",
    description: "Préparer des synthèses et des options compréhensibles pour éclairer les choix du gestionnaire.",
  },
] as const;

export const roadmap = [
  {
    phase: "Phase 1",
    title: "Conception et cadrage",
    description: "Consolider les besoins, le périmètre fonctionnel, les acteurs et la modélisation du projet.",
  },
  {
    phase: "Phase 2",
    title: "Développement du MVP",
    description: "Construire les fonctions essentielles autour d’un parking résidentiel pilote et de ses deux rôles principaux.",
  },
  {
    phase: "Phase 3",
    title: "Expérimentation pilote",
    description: "Observer l’usage de la plateforme dans un parking partenaire, lorsque les conditions seront réunies.",
  },
  {
    phase: "Phase 4",
    title: "Évaluation et amélioration",
    description: "Analyser les retours recueillis et ajuster les parcours, les règles et les priorités du produit.",
  },
  {
    phase: "Phase 5",
    title: "Évolutions intelligentes",
    description: "Étudier les fonctions avancées et les familles d’IA pertinentes, sur la base de besoins démontrés.",
  },
] as const;

export const teamName = "3ESSAS-TEAM";

export const teamSlots = [
  { name: "Membre de l’équipe", role: "Rôle à renseigner" },
  { name: "Membre de l’équipe", role: "Rôle à renseigner" },
  { name: "Membre de l’équipe", role: "Rôle à renseigner" },
] as const;
