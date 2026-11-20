#!/usr/bin/env bash
# Publica SOLO el frontend (logo, textos, estilos). No toca la infraestructura.
# Uso, desde la carpeta del proyecto en CloudShell:   bash publish-frontend.sh
set -euo pipefail
cd "$(dirname "$0")"

STACK="${STACK:-redeban-gobierno-ia}"
REGION="${REGION:-us-east-1}"
out() { aws cloudformation describe-stacks --stack-name "$STACK" --region "$REGION" \ --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text; }

echo "==> Leyendo datos del stack $STACK"
API_URL=$(out ApiBaseUrl); POOL_ID=$(out UserPoolId); CLIENT_ID=$(out UserPoolClientId)
WEB_BUCKET=$(out WebBucketName); CF_URL=$(out CloudFrontUrl); CF_ID=$(out CloudFrontDistributionId)

cat > .env <<EOF
VITE_API_BASE_URL=$API_URL
VITE_COGNITO_USER_POOL_ID=$POOL_ID
VITE_COGNITO_CLIENT_ID=$CLIENT_ID
VITE_COGNITO_REGION=$REGION
VITE_AGENTS_CATALOG_URL=/data/agents-catalog.json
EOF

echo "==> Compilando"
[ -d node_modules ] || npm install --no-audit --no-fund
npm run build

echo "==> Publicando en S3 (sin tocar el catalogo de agentes)"
aws s3 sync dist/ "s3://$WEB_BUCKET" --exclude "data/agents-catalog.json" --delete

echo "==> Limpiando cache de CloudFront"
aws cloudfront create-invalidation --distribution-id "$CF_ID" --paths "/*" >/dev/null

echo
echo "Listo. Abre $CF_URL (si ves lo anterior, recarga con Ctrl+F5; la cache tarda ~1 minuto)."