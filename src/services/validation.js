// Validacion de formularios reutilizable (etiquetas en espanol).
export function required(value) {
  return value && String(value).trim().length > 0 ? "" : "Este campo es obligatorio.";
}

export function email(value) {
  if (!value) return "";
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  return ok ? "" : "Ingrese un correo válido.";
}

/**
 * Valida un objeto segun un mapa de reglas.
 * @param {Record<string, any>} form
 * @param {Record<string, Function[]>} rules
 * @returns {{ valid: boolean, errors: Record<string, string> }}
 */
export function validate(form, rules) {
  const errors = {};
  for (const field of Object.keys(rules)) {
    for (const rule of rules[field]) {
      const msg = rule(form[field]);
      if (msg) { errors[field] = msg; break; }
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
