// Configuracion de la app. No existe ningun .env.
// - En AWS: el despliegue publica /config.json junto al sitio (generado desde los Outputs del stack).
//   El mismo build sirve para cualquier ambiente.
// - En desarrollo (npm run dev): valores por defecto para el backend local (Portal-Ia-Back, npm run dev).
let runtime = {};

// Solo aplican en `npm run dev` / pruebas. En el build de produccion no se usan.
const DEV_DEFAULTS = {
  apiBaseUrl: "http://localhost:3001",
  authMode: "local"
};

/** Debe llamarse una vez antes de montar la app. Nunca falla: si no hay config.json usa los defaults. */
export async function loadConfig() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL || "/"}config.json`, { cache: "no-store" });
    const isJson = (res.headers.get("content-type") || "").includes("json");
    if (res.ok && isJson) runtime = await res.json();
  } catch {
    runtime = {};
  }
}

/** Configuracion vigente: config.json > defaults de desarrollo > valores vacios. */
export function getConfig() {
  const dev = import.meta.env.DEV ? DEV_DEFAULTS : {};
  return {
    apiBaseUrl: runtime.apiBaseUrl ?? dev.apiBaseUrl ?? "",
    // "cognito" (AWS) o "local" (backend local con usuarios de prueba)
    authMode: runtime.authMode ?? dev.authMode ?? "cognito",
    cognitoUserPoolId: runtime.cognitoUserPoolId ?? "",
    cognitoClientId: runtime.cognitoClientId ?? "",
    cognitoRegion: runtime.cognitoRegion ?? "us-east-1",
    agentsCatalogUrl: runtime.agentsCatalogUrl ?? "/data/agents-catalog.json"
  };
}
