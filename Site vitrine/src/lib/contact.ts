export type ContactValues = {
  name: string;
  email: string;
  profile: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export const emptyContactValues: ContactValues = {
  name: "",
  email: "",
  profile: "",
  message: "",
};

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Indiquez votre nom (2 caractères minimum).";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Saisissez une adresse e-mail valide.";
  }
  if (!values.profile) {
    errors.profile = "Choisissez le profil qui vous correspond.";
  }
  if (values.message.trim().length < 20) {
    errors.message = "Décrivez votre demande en 20 caractères minimum.";
  }

  return errors;
}
