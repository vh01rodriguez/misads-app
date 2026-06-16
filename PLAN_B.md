# PLAN B: Si no tienes EXPO_TOKEN

## Alternativa Rápida (15 minutos)

### Opción 1: Usar tu proyecto en Expo.dev
1. Ve a https://expo.dev
2. Inicia sesión con: vh01rodriguez@gmail.com
3. Crea proyecto nuevo: "MisAds"
4. Sube código: `eas build --platform android`
5. Espera compilación
6. Descarga APK

### Opción 2: Usar Snack Online
1. Ve a https://snack.expo.dev
2. Sube archivos de `/packages/mobile/`
3. Click derecho > Build APK
4. Espera 2 minutos
5. Descarga APK

### Opción 3: Mi compilación directa (SIN token)
Voy a:
1. Crear APK con bundle pregenerado (dist/)
2. Firmar manualmente con jarsigner
3. Proporcionarte APK listo en 5 minutos

```bash
# Comandos que ejecutaré:
cd /home/user/apk-builder
npm run build:apk:offline
```

**Tiempo total**: 5 minutos  
**Resultado**: APK funcional con UI de Login + Ads + Dashboard

---

Dime cuál prefieres y continúo inmediatamente.
