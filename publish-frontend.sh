#!/usr/bin/env bash
# Publica SOLO el frontend (no toca la infraestructura). Sirve desde CloudShell o cualquier
# terminal con credenciales AWS. En el dia a dia lo hace GitHub Actions (.github/workflows/deploy.yml).
#   STACK=redeban-gobierno-ia REGION=us-east-1 bash publish-frontend.sh
set -euo pipefail
cd "$(dirname "$0")"
STACK="${STACK:-redeban-gobierno-ia}"
REGION="${REGION:-us-east-1}"

out() {
  aws cloudformation describe-stacks --stack-name "$STACK" --region "$REGION" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}

echo "==> Leyendo datos del stack $STACK"
API_URL=$(out ApiBaseUrl); POOL_ID=$(out UserPoolId); CLIENT_ID=$(out UserPoolClientId)
WEB_BUCKET=$(out WebBucketName); CF_URL=$(out CloudFrontUrl); CF_ID=$(out CloudFrontDistributionId)

echo "==> Compilando"
[ -d node_modules ] || npm ci --no-audit --no-fund
npm run build

echo "==> Generando config.json (la configuracion de produccion)"
cat > dist/config.json <<EOF
{
  "apiBaseUrl": "$API_URL",
  "authMode": "cognito",
  "cognitoUserPoolId": "$POOL_ID",
  "cognitoClientId": "$CLIENT_ID",
  "cognitoRegion": "$REGION",
  "agentsCatalogUrl": "/data/agents-catalog.json"
}
EOF

echo "==> Publicando en S3 (sin tocar el catalogo de agentes)"
# Archivos con hash en el nombre: cache larga. index.html y config.json: sin cache.
aws s3 sync dist/ "s3://$WEB_BUCKET" --exclude "data/agents-catalog.json" --exclude "index.html" --exclude "config.json" \
  --delete --cache-control "public,max-age=31536000,immutable"
aws s3 cp dist/index.html "s3://$WEB_BUCKET/index.html" --cache-control "no-cache" --content-type "text/html"
aws s3 cp dist/config.json "s3://$WEB_BUCKET/config.json" --cache-control "no-cache" --content-type "application/json"

echo "==> Limpiando cache de CloudFront"
aws cloudfront create-invalidation --distribution-id "$CF_ID" --paths "/index.html" "/config.json" >/dev/null

echo
echo "Listo. Abre $CF_URL"
