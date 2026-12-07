export const siteConfig = {
  name: "3ESSAS",
  tagline: "Sécurité Intelligente de quartier",
  subtitle: "Plateforme SaaS de gestion des parkings résidentiels et de coordination des gardiens.",
  contactEmail: "belkasmiabderrahman207@gmail.com",
  socialLinks: [] as Array<{ label: string; href: string }>,
};

export const navigation = [
  { label: "Accueil", to: "/" },
  { label: "Fonctionnalités", to: "/fonctionnalites" },
  { label: "Perspectives", to: "/perspectives" },
  { label: "Le projet", to: "/projet" },
] as const;
