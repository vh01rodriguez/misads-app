#!/bin/bash

# BUILD APK SCRIPT - MisAds
# Uso: ./build-apk.sh <EXPO_TOKEN_AQUÍ>
# O:   EXPO_TOKEN=xxx ./build-apk.sh

set -e

cd "$(dirname "$0")/packages/mobile"

EXPO_TOKEN="${1:-${EXPO_TOKEN}}"

if [ -z "$EXPO_TOKEN" ]; then
    echo "❌ EXPO_TOKEN no proporcionado"
    echo ""
    echo "Opciones:"
    echo "1. ./build-apk.sh <tu_token_aquí>"
    echo "2. export EXPO_TOKEN=<token> && ./build-apk.sh"
    echo "3. eas login  # Inicia sesión interactivamente"
    echo ""
    echo "¿Dónde obtener token?"
    echo "👉 https://expo.dev/settings/access-tokens"
    echo ""
    exit 1
fi

echo "🚀 Compilando MisAds APK..."
echo "📦 Plataforma: Android (API 21+)"
echo "📱 Package: com.vh01rodriguez.misads"
echo ""

export EXPO_TOKEN="$EXPO_TOKEN"

# Build con EAS (espera ~10-15 minutos)
npx eas-cli build --platform android --profile production --wait --non-interactive

echo ""
echo "✅ APK Compilado exitosamente"
echo ""
echo "📥 Descargando APK..."

# Obtener URL de descarga
APK_URL=$(npx eas-cli build:list --platform android --json | jq -r '.builds[0].artifacts.buildUrl' 2>/dev/null || echo "Manual")

if [ "$APK_URL" != "Manual" ]; then
    echo "APK disponible en: $APK_URL"
    echo ""
    echo "💾 Descargando..."
    curl -o "./misads-$(date +%s).apk" "$APK_URL"
else
    echo "⚠️  Revisa https://expo.dev/builds para descargar tu APK"
fi

echo ""
echo "✨ ¡Listo! Instala en Android:"
echo "1. Descarga el APK"
echo "2. Abre en Android"
echo "3. Toca 'Instalar'"

