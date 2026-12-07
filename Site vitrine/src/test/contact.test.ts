import { describe, expect, it } from "vitest";

import { validateContact, type ContactValues } from "@/lib/contact";

const validValues: ContactValues = {
  name: "Abderrahmane",
  email: "abderrahmane@example.fr",
  profile: "Gestionnaire de parking",
  message: "Je souhaite présenter le fonctionnement de notre parking résidentiel.",
};

describe("Contact validation", () => {
  it("accepts a complete request", () => {
    expect(validateContact(validValues)).toEqual({});
  });

  it("rejects an invalid email address", () => {
    expect(validateContact({ ...validValues, email: "adresse-invalide" }).email).toBeDefined();
  });

  it("requires a visitor profile", () => {
    expect(validateContact({ ...validValues, profile: "" }).profile).toBeDefined();
  });

  it("requires a message of at least 20 characters", () => {
    expect(validateContact({ ...validValues, message: "Trop court" }).message).toBeDefined();
  });
});
