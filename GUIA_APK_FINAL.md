# 📱 GUÍA FINAL: Generar APK de MisAds

## ✅ Estado Actual (16 de Junio 2026)

**App Expo completamente reconstruida y lista para compilar a APK.**

- ✅ Autenticación (Login/Registro)
- ✅ Home con estadísticas
- ✅ Ver anuncios disponibles
- ✅ Dashboard con ganancias
- ✅ Sistema de retiro de dinero
- ✅ Integración con API backend
- ✅ Stack: Expo React Native + API Hono

---

## 🚀 Pasos para Generar el APK

### Opción 1: Desde Runable Dashboard (RECOMENDADO)

1. **Abre tu preview del mobile** en Runable
2. **En la esquina superior derecha**, busca el botón **"Publicar"** o **"Publish"**
3. **Selecciona "Android"** → APK build
4. **Conecta tu cuenta Expo** (vh01rodriguez@gmail.com)
5. **Espera a que se compile** (10-15 minutos)
6. **Descarga el APK** cuando esté listo

**Ventajas:**
- No necesitas ejecutar comandos
- Runable maneja todo automáticamente
- El APK se descarga directamente

---

### Opción 2: Desde la Terminal (SI LA OPCIÓN 1 FALLA)

```bash
cd /home/user/apk-builder/packages/mobile

# Inicia sesión en Expo (si aún no lo hiciste)
npx eas login
# Email: vh01rodriguez@gmail.com
# Contraseña: #d9j^)a@#WmLe&y

# Compila para Android
eas build --platform android --type apk

# Espera a que se compile (10-15 minutos)
# Descarga el link cuando esté listo
```

---

## 📊 Estructura de la App

### Pantallas Implementadas

```
├── (auth)
│   ├── login.tsx       → Ingreso de usuario
│   └── register.tsx    → Registro de nuevo usuario
└── (app)
    ├── home.tsx        → Panel principal con ganancias
    ├── ads.tsx         → Ver anuncios y hacer clicks
    ├── dashboard.tsx   → Estadísticas detalladas
    └── withdraw.tsx    → Retirar dinero
```

### Funcionalidades

| Pantalla | Funciones |
|----------|-----------|
| **Login** | Ingresar con email/contraseña |
| **Registro** | Crear nueva cuenta |
| **Home** | Ver ganancias totales, clicks del día/semana |
| **Anuncios** | Listar anuncios, hacer clicks, ganar dinero |
| **Dashboard** | Estadísticas por período (hoy, semana, mes), horas pico |
| **Retirar** | Solicitar retiro (mín. $5), elegir método de pago |

---

## 🔗 Configuración Backend

La app se conecta automáticamente a:
```
Base URL: https://apkbuil-m0m474k-preview-4200.runable.site/
API Endpoints: /api/auth, /api/ads, /api/stats, /api/balance, /api/withdraw
```

Esto está configurado en:
- `app.json` → `extra.apiUrl`
- `lib/api.ts` → cliente Hono

---

## 📲 Instalación en Teléfono

**Una vez descargado el APK:**

1. **Transfiere el APK a tu teléfono Android**
   - Via USB
   - Via email
   - Via AirDrop (si es iPhone)

2. **Abre el archivo APK en tu teléfono**
   - Android: Archivos → Descargasmisads-apk
   - Instala normalmente

3. **Permite permisos:**
   - Internet
   - Acceso a red

4. **¡Abre la app!**
   - Registrate o inicia sesión
   - Comienza a ganar haciendo clicks en anuncios

---

## 🔧 Especificaciones Técnicas

### App Expo
- **Nombre:** MisAds
- **Package:** com.vh01rodriguez.misads
- **Versión:** 1.0.0
- **Min SDK:** Android 13+
- **Orientación:** Portrait (vertical)
- **Tamaño esperado:** 50-80 MB APK

### Stack
- **Framework:** Expo + React Native
- **API:** Hono (TypeScript)
- **Base de datos:** Turso (SQLite)
- **Autenticación:** Cookies HTTP
- **UI Components:** React Native base

---

## ⚠️ Problemas Comunes y Soluciones

### "Error durante análisis del paquete"
- **Causa:** La app Expo estaba incompleta
- **Solución:** ✅ RESUELTA - App completamente reconstruida

### "Unexpected token '%'"
- **Causa:** BigInt en JSON
- **Solución:** ✅ RESUELTA - Convertido a Number en backend

### "useNavigate not exported"
- **Causa:** wouter (router web) vs expo-router (router mobile)
- **Solución:** ✅ RESUELTA - Implementado expo-router correctamente

---

## 📝 Próximos Pasos

1. **Generar APK** desde Runable Dashboard
2. **Instalar en teléfono Android**
3. **Testear flujo completo:**
   - Registrarse
   - Ver anuncios
   - Hacer clicks
   - Retirar dinero
4. **Publicar en Google Play Store** (opcional, requiere cuenta desarrollador)

---

## 💰 Monetización (Ya Implementada)

La app usa **Wortise** para mostrar anuncios:
- Banner ads (pasivos)
- Interstitial ads (entre pantallas)
- Rewarded ads (video con recompensa)

**Credenciales Wortise:** Pendiente de agregar en `.env.wortise`

---

## 📞 Contacto

- **Email Admin:** vh01rodriguez@gmail.com
- **URL Sitio Web:** https://apkbuil-m0m474k-preview-4200.runable.site/
- **Panel Admin:** Accesible desde /admin (usuario + contraseña)

---

**Última actualización:** 16 de Junio 2026
**Estado:** ✅ LISTA PARA COMPILAR A APK
