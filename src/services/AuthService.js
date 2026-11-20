// AuthService — AWS Cognito User Pool (panel admin).
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails
} from "amazon-cognito-identity-js";
import { resolveRole, canAccess } from "@/services/permissions";

const poolData = {
  UserPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
  ClientId: import.meta.env.VITE_COGNITO_CLIENT_ID
};

function userPool() {
  return new CognitoUserPool(poolData);
}

// Lee cognito:groups del ID token que la libreria guarda en localStorage.
// Sincrono y sin depender de que la sesion este vigente (la API valida el token igualmente).
function readGroupsFromStorage() {
  try {
    const prefix = `CognitoIdentityServiceProvider.${poolData.ClientId}`;
    const username = localStorage.getItem(`${prefix}.LastAuthUser`);
    const token = username && localStorage.getItem(`${prefix}.${username}.idToken`);
    if (!token) return [];
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(decodeURIComponent(escape(atob(b64))));
    return payload["cognito:groups"] || [];
  } catch {
    return [];
  }
}

export const authService = {
  /** @returns {Promise<Object>} sesion de Cognito */
  login(username, password) {
    return new Promise((resolve, reject) => {
      const user = new CognitoUser({ Username: username, Pool: userPool() });
      const details = new AuthenticationDetails({ Username: username, Password: password });
      user.authenticateUser(details, {
        onSuccess: (session) => resolve(session),
        onFailure: (err) => reject(err)
      });
    });
  },

  logout() {
    return new Promise((resolve) => {
      const user = userPool().getCurrentUser();
      if (user) user.signOut();
      resolve();
    });
  },

  /** @returns {Promise<string>} JWT de acceso vigente */
  getToken() {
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
    const user = userPool().getCurrentUser();
    return !!user;
  },

  /** Rol del usuario segun el claim cognito:groups del ID token (sincrono). */
  getRole() {
    return resolveRole(readGroupsFromStorage());
  },

  /** @param {string} section valor de SECTIONS */
  can(section) {
    return canAccess(this.getRole(), section);
  }
};
