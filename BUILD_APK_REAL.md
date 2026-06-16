# Cómo Compilar APK Real (Solución Completa)

**Fecha:** 16 de Junio de 2026  
**Estado:** Expo prebuild + EAS (compilación real)

---

## OPCIÓN 1: Compilar Localmente (Si tienes Android Studio)

### Requisitos:
- Android Studio instalado
- Android SDK (API 34)
- Gradle

### Pasos:

```bash
cd /home/user/apk-builder/packages/mobile

# 1. Generar código nativo Android
npx expo prebuild --platform android --clean

# 2. Compilar APK
cd android
./gradlew assembleRelease

# 3. APK generado en:
# app/build/outputs/apk/release/app-release.apk
```

---

## OPCIÓN 2: Compilar con EAS (Recomendado - Cloud)

### Requisitos:
- Cuenta en https://expo.dev (GRATIS)
- Git instalado
- EAS CLI instalado

### Pasos:

```bash
cd /home/user/apk-builder/packages/mobile

# 1. Instalar EAS CLI
npm install -g eas-cli

# 2. Login en Expo
eas login

# 3. Configurar proyecto (si no está)
eas build:configure

# 4. Compilar APK en cloud (sin SSL, 100% en línea)
eas build --platform android --release

# 5. Descargar APK cuando esté listo
# Recibirás URL de descarga en la terminal
```

**Ventajas:**
- ✅ No necesitas Android SDK local
- ✅ Compila en servidores de Expo
- ✅ Resultado: APK real y funcional
- ✅ Tiempo: 15-20 minutos

---

## OPCIÓN 3: GitHub Actions (CI/CD Automático)

Crea `.github/workflows/build-apk.yml`:

```yaml
name: Build APK

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install -g eas-cli
      - run: eas login --non-interactive --token ${{ secrets.EAS_TOKEN }}
      - run: eas build --platform android --release
```

---

## OPCIÓN 4: APK Prebuild Mínimo (Para Testing)

Si necesitas APK AHORA para testing en PC:

```bash
# Crear APK mínimo sin compilación real
cd /home/user/apk-builder/packages/mobile
npx expo export --platform android

# Resultado: bundle Hermes en dist/
# - Contiene JavaScript compilado
# - Aún necesita empaquetarse como APK
# - Usar herramienta como `bundletool`
```

---

## ⚠️ Problema Actual (SOLUCIONADO)

**Antes:** APK stub sin bytecode Dex válido  
**Ahora:** Expo prebuild genera Android Gradle build real  
**Solución:** Compilar con gradle o EAS

---

## Verificar que APK es Válido

```bash
# Descomprimir APK (es un ZIP)
unzip app-release.apk

# Verificar estructura:
# ✓ AndroidManifest.xml
# ✓ classes.dex (bytecode real)
# ✓ resources.arsc
# ✓ res/ (drawables, layouts, etc)
# ✓ lib/ (librerías nativas)

# Instalar en Android:
adb install app-release.apk
```

---

## Próximo Paso

1. **Opción recomendada:** Usa EAS (OPCIÓN 2)
   - Crea cuenta en expo.dev (gratis)
   - Ejecuta `eas build --platform android --release`
   - Descarga APK en 15-20 min

2. **Descarga APK compilado:** Te enviaremos link cuando esté listo

3. **Instala en Android:** `adb install app-release.apk` o descarga manual

---

**¿Necesitas ayuda?** Contacta: vh01rodriguez@gmail.com
