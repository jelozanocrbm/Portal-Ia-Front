# CoeIA Portal — Frontend

SPA en Vue 3 + Vite del portal de gobierno de IA de Redeban. Idioma: es-CO.
Consume el backend (repo `coeia-portal-backend`) por HTTP REST y usa Cognito para el panel admin.

## Estructura

```
src/
  App.vue, main.js
  router/                    Rutas (publicas y /admin)
  views/public/              Landing, formularios, FAQ, catalogo de agentes
  views/admin/               Login, panel de FAQs, visor de solicitudes
  components/                business/ y shared/
  schemas/                   Esquemas de formularios y catalogos
  services/                  http, AuthService, FAQ, Submission, AdminServices, catalogo
  stores/                    Pinia
  __tests__/                 Pruebas (Vitest)
public/                      data/agents-catalog.json, img/
publish-frontend.sh          Compila y publica en S3 + CloudFront
```

## Desarrollo local

```
npm install
Copy-Item .env.example .env     # PowerShell (en bash: cp .env.example .env)
npm run dev                     # http://localhost:5173
```

Completar `.env` con los valores del stack del backend:

| Variable | Origen (Output del stack) |
|---|---|
| `VITE_API_BASE_URL` | `ApiBaseUrl` |
| `VITE_COGNITO_USER_POOL_ID` | `UserPoolId` |
| `VITE_COGNITO_CLIENT_ID` | `UserPoolClientId` |
| `VITE_COGNITO_REGION` | region del stack |
| `VITE_AGENTS_CATALOG_URL` | `/data/agents-catalog.json` |

## Scripts

- `npm run build` genera `dist/`
- `npm run preview` sirve el build
- `npm test` ejecuta Vitest
- `npm run lint` ejecuta ESLint

## Publicacion

Requiere el backend ya desplegado. Desde CloudShell, en la raiz de este repo:

```
STACK=redeban-gobierno-ia bash publish-frontend.sh
```

El script lee las salidas del stack, genera `.env`, compila, sincroniza `dist/` con el bucket web
(sin tocar `data/agents-catalog.json`) e invalida la cache de CloudFront.
