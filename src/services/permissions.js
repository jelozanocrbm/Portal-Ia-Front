// Permisos. Segun la arquitectura, el portal es publico para los empleados y solo el
// panel de administracion exige iniciar sesion (Cognito, grupo "Admin").
export const SECTIONS = Object.freeze({
  HOME: "home",
  FORMS: "forms",
  NEWS: "news",
  FAQS: "faqs",
  WHITELIST: "whitelist",
  ADMIN: "admin"
});

export const ROLES = Object.freeze({
  ADMIN: "Admin",
  PUBLIC: "Publico"
});

// Secciones abiertas a cualquier visitante, con o sin sesion.
const PUBLIC_SECTIONS = [SECTIONS.HOME, SECTIONS.FORMS, SECTIONS.NEWS, SECTIONS.FAQS, SECTIONS.WHITELIST];

/** @param {string[]} groups grupos del token. Sin grupo Admin el visitante es publico. */
export function resolveRole(groups = []) {
  return groups.includes(ROLES.ADMIN) ? ROLES.ADMIN : ROLES.PUBLIC;
}

export function canAccess(role, section) {
  if (PUBLIC_SECTIONS.includes(section)) return true;
  return role === ROLES.ADMIN;
}
