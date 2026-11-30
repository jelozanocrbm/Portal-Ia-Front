// Politica de contrasenas del User Pool (infra/template.yaml). Se valida aqui solo para dar
// un mensaje claro; Cognito vuelve a validarla en el servidor.
export const MIN_PASSWORD_LENGTH = 12;

/** @returns {string[]} problemas encontrados; vacio si la contrasena cumple. */
export function passwordProblems(password = "") {
  const problems = [];
  if (password.length < MIN_PASSWORD_LENGTH) problems.push(`al menos ${MIN_PASSWORD_LENGTH} caracteres`);
  if (!/[a-z]/.test(password)) problems.push("una minúscula");
  if (!/[A-Z]/.test(password)) problems.push("una mayúscula");
  if (!/[0-9]/.test(password)) problems.push("un número");
  if (!/[^A-Za-z0-9]/.test(password)) problems.push("un símbolo");
  return problems;
}
