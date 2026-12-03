import { describe, it, expect } from "vitest";
import { validate, required, email } from "../services/validation";

describe("validation (frontend)", () => {
  it("required marca campos vacios", () => {
    expect(required("")).not.toBe("");
    expect(required("ok")).toBe("");
  });

  it("email valida formato", () => {
    expect(email("a@b.com")).toBe("");
    expect(email("mal")).not.toBe("");
  });

  it("validate agrega el primer error por campo", () => {
    const result = validate({ nombre: "", correo: "x" }, { nombre: [required], correo: [required, email] });
    expect(result.valid).toBe(false);
    expect(result.errors.nombre).toBeTruthy();
    expect(result.errors.correo).toBeTruthy();
  });

  it("validate es valido cuando se cumplen las reglas", () => {
    const result = validate({ nombre: "Ana", correo: "ana@co.com" }, { nombre: [required], correo: [required, email] });
    expect(result.valid).toBe(true);
  });
});
