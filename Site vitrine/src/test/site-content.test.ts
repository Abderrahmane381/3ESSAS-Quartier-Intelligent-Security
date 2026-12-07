import { describe, expect, it } from "vitest";

import { aiFamilies, features, roadmap, roles, steps } from "@/lib/site-content";
import { siteConfig } from "@/lib/site-config";

describe("3ESSAS V2 scope", () => {
  it("presents exactly seven main features", () => {
    expect(features).toHaveLength(7);
  });

  it("keeps seven AI families as the studied perspectives", () => {
    expect(aiFamilies).toHaveLength(7);
  });

  it("describes a five-phase roadmap", () => {
    expect(roadmap).toHaveLength(5);
  });

  it("uses a four-step operating flow", () => {
    expect(steps).toHaveLength(4);
  });

  it("limits the main MVP users to manager and guards", () => {
    expect(roles.map((role) => role.name)).toEqual(["Gestionnaire de parking", "Gardien"]);
  });

  it("uses only the public contact address supplied by the project owner", () => {
    expect(siteConfig.contactEmail).toBe("belkasmiabderrahman207@gmail.com");
    expect(siteConfig.socialLinks).toEqual([]);
  });
});
