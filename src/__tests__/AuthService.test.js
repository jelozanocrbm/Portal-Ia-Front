import { describe, it, expect, vi, beforeEach } from "vitest";

// Simula la libreria de Cognito para probar el primer ingreso con clave temporal.
const state = { mode: "ok", completed: null };
vi.mock("amazon-cognito-identity-js", () => {
  class CognitoUserPool { getCurrentUser() { return null; } }
  class AuthenticationDetails {}
  class CognitoUser {
    authenticateUser(_details, cb) {
      if (state.mode === "new-password") cb.newPasswordRequired({}, []);
      else if (state.mode === "fail") cb.onFailure(Object.assign(new Error("x"), { code: "NotAuthorizedException" }));
      else cb.onSuccess({});
    }
    completeNewPasswordChallenge(password, attrs, cb) {
      state.completed = password;
      if (state.mode === "weak") cb.onFailure(Object.assign(new Error("x"), { code: "InvalidPasswordException" }));
      else cb.onSuccess({});
    }
  }
  return { CognitoUserPool, CognitoUser, AuthenticationDetails };
});
vi.mock("@/config", () => ({
  getConfig: () => ({ authMode: "cognito", cognitoUserPoolId: "us-east-1_T", cognitoClientId: "cid", apiBaseUrl: "" })
}));

import { authService } from "@/services/AuthService";

beforeEach(() => { state.mode = "ok"; state.completed = null; authService.cancelNewPassword(); });

describe("AuthService (Cognito)", () => {
  it("ingreso normal no pide cambio de contraseña", async () => {
    expect(await authService.login("ana", "x")).toEqual({ newPasswordRequired: false });
  });

  it("primer ingreso con clave temporal exige definir una nueva", async () => {
    state.mode = "new-password";
    expect(await authService.login("ana", "temporal")).toEqual({ newPasswordRequired: true });
    await authService.completeNewPassword("ClaveNueva12+!");
    expect(state.completed).toBe("ClaveNueva12+!");
  });

  it("no se puede completar un cambio que no está pendiente", async () => {
    await expect(authService.completeNewPassword("ClaveNueva12+!")).rejects.toThrow("pendiente");
  });

  it("cancelar descarta el cambio pendiente", async () => {
    state.mode = "new-password";
    await authService.login("ana", "temporal");
    authService.cancelNewPassword();
    await expect(authService.completeNewPassword("ClaveNueva12+!")).rejects.toThrow("pendiente");
  });

  it("propaga el error cuando Cognito rechaza la contraseña nueva", async () => {
    state.mode = "new-password";
    await authService.login("ana", "temporal");
    state.mode = "weak";
    await expect(authService.completeNewPassword("debil")).rejects.toMatchObject({ code: "InvalidPasswordException" });
  });

  it("propaga el error de credenciales incorrectas", async () => {
    state.mode = "fail";
    await expect(authService.login("ana", "mala")).rejects.toMatchObject({ code: "NotAuthorizedException" });
  });
});
