import { describe, it, expect } from "vitest";
import { SECTIONS, ROLES, resolveRole, canAccess } from "@/services/permissions";

describe("permissions", () => {
  it("solo el grupo Admin da rol Admin; el resto es publico", () => {
    expect(resolveRole(["Admin"])).toBe(ROLES.ADMIN);
    expect(resolveRole(["Otro", "Admin"])).toBe(ROLES.ADMIN);
    expect(resolveRole([])).toBe(ROLES.PUBLIC);
    expect(resolveRole(["COE"])).toBe(ROLES.PUBLIC);
  });

  it("las secciones del portal son publicas para cualquiera", () => {
    for (const s of [SECTIONS.HOME, SECTIONS.FORMS, SECTIONS.NEWS, SECTIONS.FAQS, SECTIONS.WHITELIST]) {
      expect(canAccess(ROLES.PUBLIC, s)).toBe(true);
      expect(canAccess(ROLES.ADMIN, s)).toBe(true);
    }
  });

  it("la administracion es solo para Admin", () => {
    expect(canAccess(ROLES.ADMIN, SECTIONS.ADMIN)).toBe(true);
    expect(canAccess(ROLES.PUBLIC, SECTIONS.ADMIN)).toBe(false);
    expect(canAccess("rol-inventado", SECTIONS.ADMIN)).toBe(false);
  });
});
