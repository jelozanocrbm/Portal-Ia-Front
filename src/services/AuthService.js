// AuthService — dos modos segun config.authMode:
//   "cognito": AWS Cognito User Pool (produccion).
//   "local":   backend local con usuarios de prueba (solo desarrollo, ver Portal-Ia-Back/local).
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails
} from "amazon-cognito-identity-js";
import { resolveRole, canAccess } from "@/services/permissions";
import { getConfig } from "@/config";

const LOCAL_TOKEN_KEY = "coeia.local.token";

const isLocal = () => getConfig().authMode === "local";

function userPool() {
  const cfg = getConfig();
  return new CognitoUserPool({ UserPoolId: cfg.cognitoUserPoolId, ClientId: cfg.cognitoClientId });
}

/** Payload (segunda parte) de un JWT o del token local. null si no se puede leer. */
function decodePayload(token) {
  try {
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
  } catch {
    return null;
  }
}

function readLocalToken() {
  const token = localStorage.getItem(LOCAL_TOKEN_KEY);
  const payload = token && decodePayload(token);
  if (!payload || !payload.exp || payload.exp < Date.now()) return null;
  return token;
}

// Claims del ID token que la libreria guarda en localStorage (o del token local).
// Sincrono y sin depender de que la sesion este vigente (la API valida el token igualmente).
function readClaims() {
  try {
    if (isLocal()) return decodePayload(readLocalToken() || "") || {};
    const prefix = `CognitoIdentityServiceProvider.${getConfig().cognitoClientId}`;
    const username = localStorage.getItem(`${prefix}.LastAuthUser`);
    const token = username && localStorage.getItem(`${prefix}.${username}.idToken`);
    return (token && decodePayload(token)) || {};
  } catch {
    return {};
  }
}

async function localLogin(username, password) {
  const res = await fetch(`${getConfig().apiBaseUrl}/local/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) throw Object.assign(new Error("Credenciales invalidas"), { code: "NotAuthorizedException" });
  const { token } = await res.json();
  localStorage.setItem(LOCAL_TOKEN_KEY, token);
}

// Usuario que ingreso con la clave temporal y debe fijar una nueva (desafio NEW_PASSWORD_REQUIRED).
let pendingUser = null;

export const authService = {
  /**
   * @returns {Promise<{newPasswordRequired: boolean}>} newPasswordRequired = true cuando es el
   * primer ingreso con clave temporal: debe llamarse completeNewPassword().
   */
  async login(username, password) {
    if (isLocal()) {
      await localLogin(username, password);
      return { newPasswordRequired: false };
    }
    return new Promise((resolve, reject) => {
      const user = new CognitoUser({ Username: username, Pool: userPool() });
      const details = new AuthenticationDetails({ Username: username, Password: password });
      user.authenticateUser(details, {
        onSuccess: () => resolve({ newPasswordRequired: false }),
        onFailure: (err) => reject(err),
        newPasswordRequired: () => {
          pendingUser = user;
          resolve({ newPasswordRequired: true });
        }
      });
    });
  },

  /** Fija la contrasena definitiva tras el primer ingreso con clave temporal. */
  completeNewPassword(newPassword) {
    return new Promise((resolve, reject) => {
      if (!pendingUser) return reject(new Error("No hay un cambio de contraseña pendiente"));
      pendingUser.completeNewPasswordChallenge(newPassword, {}, {
        onSuccess: () => {
          pendingUser = null;
          resolve();
        },
        onFailure: (err) => reject(err)
      });
    });
  },

  /** Descarta un cambio de contrasena pendiente (por ejemplo, al volver al formulario de ingreso). */
  cancelNewPassword() {
    pendingUser = null;
  },

  logout() {
    return new Promise((resolve) => {
      pendingUser = null;
      if (isLocal()) {
        localStorage.removeItem(LOCAL_TOKEN_KEY);
        return resolve();
      }
      const user = userPool().getCurrentUser();
      if (user) user.signOut();
      resolve();
    });
  },

  /** @returns {Promise<string>} JWT vigente */
  getToken() {
    if (isLocal()) {
      const token = readLocalToken();
      return token ? Promise.resolve(token) : Promise.reject(new Error("No hay sesión activa"));
    }
    return new Promise((resolve, reject) => {
      const user = userPool().getCurrentUser();
      if (!user) return reject(new Error("No hay sesión activa"));
      user.getSession((err, session) => {
        if (err || !session || !session.isValid()) {
          return reject(err || new Error("Sesión inválida"));
        }
        resolve(session.getIdToken().getJwtToken());
      });
    });
  },

  /** @returns {boolean} */
  isAuthenticated() {
    if (isLocal()) return !!readLocalToken();
    return !!userPool().getCurrentUser();
  },

  /** Nombre de usuario de la sesion actual ("" si no hay). */
  getUsername() {
    const c = readClaims();
    return String(c["cognito:username"] || c.username || "").toLowerCase();
  },

  /** Rol del usuario segun el claim cognito:groups del ID token (sincrono). */
  getRole() {
    return resolveRole(readClaims()["cognito:groups"] || []);
  },

  /** @param {string} section valor de SECTIONS */
  can(section) {
    return canAccess(this.getRole(), section);
  }
};
