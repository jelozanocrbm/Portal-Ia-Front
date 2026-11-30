import { describe, it, expect } from "vitest";
import { passwordProblems } from "@/utils/passwordPolicy";

describe("passwordProblems", () => {
  it("acepta una contraseña que cumple la política", () => {
    expect(passwordProblems("ClaveSegura12+!")).toEqual([]);
  });

  it("indica cada requisito que falta", () => {
    expect(passwordProblems("")).toHaveLength(5);
    expect(passwordProblems("clavesegura12+!")).toEqual(["una mayúscula"]);
    expect(passwordProblems("CLAVESEGURA12+!")).toEqual(["una minúscula"]);
    expect(passwordProblems("ClaveSegura++++!")).toEqual(["un número"]);
    expect(passwordProblems("ClaveSegura1234")).toEqual(["un símbolo"]);
    expect(passwordProblems("Cs1+")).toEqual(["al menos 12 caracteres"]);
  });
});
