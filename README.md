# CoeIA Portal — Frontend

SPA en Vue 3 + Vite del portal de gobierno de IA de Redeban. Idioma: es-CO.
Consume el backend (repo `Portal-Ia-Back`) por HTTP REST y usa Cognito para el login.

## Estructura

```
src/
  App.vue, main.js, config.js  config.js lee /config.json (AWS) o usa defaults de desarrollo
  router/                      Rutas
  views/public/                Landing, formularios, noticias, FAQ, catálogo de agentes
  views/admin/                 Panel de FAQs, noticias, usuarios y solicitudes
  services/                    http, AuthService, permissions, FAQ, News, Submission, ...
  __tests__/                   Pruebas (Vitest)
.github/workflows/deploy.yml   Despliegue automático a AWS
publish-frontend.sh            Despliegue manual (alternativa)
```

## Desarrollo local (sin AWS)

1. En `Portal-Ia-Back`: `npm install && npm run dev` (queda en `http://localhost:3001`).
2. En este repo:

```
npm install
npm run dev                     # http://localhost:5173
```

El portal es público (sin login). Para el panel use "Acceso administradores" con `admin / admin123`.

No hay `.env`. En desarrollo la app apunta sola a `http://localhost:3001` con login local
(defaults en `src/config.js`). En AWS el despliegue publica un `config.json` generado desde los Outputs del stack.

## Scripts

- `npm run build` genera `dist/`
- `npm test` ejecuta Vitest
- `npm run lint` ejecuta ESLint

## Acceso

El portal es público para los empleados. Solo `/admin` exige iniciar sesión (Cognito, grupo `Admin`).
Las reglas están en `src/services/permissions.js`.

## Publicación

Automática al hacer push a `main`. Configuración y pasos en
`Portal-Ia-Back/docs/DESPLIEGUE-AWS.md`.
