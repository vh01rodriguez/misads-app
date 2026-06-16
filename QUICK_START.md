# APK Builder Pro - Quick Start en 5 Minutos

## 🎯 Objetivo
Verificar que el sitio web funciona correctamente y que puedas registrarte, crear un build y acceder al admin.

---

## ✅ Verificación Rápida

### 1. Sitio Web Online
```bash
# ✅ Sitio está en: https://apkbuil-m0m474k-preview-4200.runable.site/
curl https://apkbuil-m0m474k-preview-4200.runable.site/api/health
# Respuesta esperada: {"status":"ok"}
```

### 2. Rutas Disponibles
- **/** - Landing page (pública)
- **/auth** - Login/Register (pública)
- **/dashboard** - Dashboard principal (requiere login)
- **/builder/misads** - Builder de MisAds (requiere login)
- **/build/:id** - Detalles del build (requiere login)
- **/admin** - Panel administrador (requiere login + rol admin)

---

## 🚀 Pasos para Usar

### Paso 1: Acceder al Sitio
Ve a: **https://apkbuil-m0m474k-preview-4200.runable.site/**

Deberías ver:
- Navbar con "APK Builder Pro"
- Hero section "Build Custom APKs Instantly"
- Botones "Sign In" y "Sign Up"
- 3 tarjetas de características

### Paso 2: Crear Cuenta
1. Haz clic en "Sign Up"
2. Completa:
   - **Email:** tu@email.com (o el que prefieras)
   - **Contraseña:** MisContraseña123 (mínimo 8 caracteres)
   - **Nombre:** Tu Nombre
3. Haz clic en "Sign Up"
4. Serás redirigido automáticamente al Dashboard

### Paso 3: Acceder al Dashboard
Una vez logeado, verás:
- Saludo personalizado "Welcome, [Your Name]"
- Botón "Admin Panel" (solo si eres admin)
- Sección "Quick Actions" con 2 opciones:
  - Build MisAds APK
  - Build Custom App
- Tabla "Your Builds" (vacía al principio)

### Paso 4: Crear un APK de Prueba
1. Haz clic en "Build MisAds APK"
2. Llena el formulario:
   - **App Name:** MisAds (o el que quieras)
   - **App Bundle ID:** com.misads.app (debe ser único)
   - **Primary Color:** #2563EB (color azul)
   - **Secondary Color:** #10B981 (color verde)
   - **App Icon:** (opcional)
3. Haz clic en "Build APK"
4. Verás un mensaje de éxito con el Build ID
5. Serás redirigido a la página de detalles

### Paso 5: Ver Detalles del Build
En la página `/build/:id` verás:
- **Build Information:** nombre, bundle ID, colores, fecha creación
- **Status:** Pendiente/Construyendo/Éxito/Fallo
- **Build Logs:** Registro en tiempo real del proceso

### Paso 6: Acceder como Admin (Opcional)
Si tu cuenta es admin:
1. En el Dashboard, haz clic en "Admin Panel"
2. Verás:
   - **Estadísticas:** usuarios totales, builds, descargas, tasa de éxito
   - **Gestión de usuarios:** tabla con todos los usuarios
   - **Acciones:** habilitar/deshabilitar usuarios

---

## 🔍 Verificación de Funcionalidades

### Frontend ✅
- [ ] Landing page carga correctamente
- [ ] Formulario de registro funciona
- [ ] Formulario de login funciona
- [ ] Dashboard muestra después de logearse
- [ ] Builder form aparece sin errores
- [ ] Build detail page actualiza en tiempo real
- [ ] Admin panel muestra estadísticas

### Backend (API) ✅
- [ ] `/api/health` responde OK
- [ ] `/api/auth/register` crea usuarios
- [ ] `/api/auth/login` autentica
- [ ] `/api/builds/create` crea builds
- [ ] `/api/builds/list` lista builds del usuario
- [ ] `/api/admin/stats` muestra estadísticas

### Database ✅
- [ ] Usuarios se guardan correctamente
- [ ] Builds se registran en la BD
- [ ] Las credenciales se hashean (bcryptjs)
- [ ] Logs se almacenan

---

## 📊 API Endpoints para Pruebas Manuales

### Test de Registro
```bash
curl -X POST http://localhost:4200/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456",
    "name": "Test User"
  }' \
  -c cookies.txt
```

### Test de Login
```bash
curl -X POST http://localhost:4200/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456"
  }' \
  -c cookies.txt
```

### Test de Usuario Actual
```bash
curl http://localhost:4200/api/auth/me \
  -b cookies.txt
```

### Test de Crear Build
```bash
curl -X POST http://localhost:4200/api/builds/create \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "buildName": "MisAds",
    "appName": "MisAds Test",
    "appBundle": "com.misads.test",
    "primaryColor": "#2563EB",
    "secondaryColor": "#10B981"
  }'
```

---

## 🆘 Solución de Problemas

### "No puedo registrarme"
- Verifica que el email no esté duplicado
- Contraseña debe tener mínimo 8 caracteres
- Intenta con otro email

### "El sitio no carga"
- Verifica que el servidor esté corriendo: `tmux ls`
- Si no está corriendo, reinicia: `cd /home/user/apk-builder && tmux new-session -d -s apk "bun run dev --port 4200"`
- Espera 5 segundos y recarga la página

### "Error 401 en API"
- Significa que no estás autenticado
- Verifica que las cookies se están guardando
- Intenta con `-c cookies.txt -b cookies.txt` en los comandos curl

### "Error en la base de datos"
- Verifica que Turso está conectado: `curl http://localhost:4200/api/health`
- Revisa el .env tiene DATABASE_URL y DATABASE_AUTH_TOKEN
- Intenta pushear de nuevo: `cd packages/web && bun run db:push`

---

## 📋 Checklist Final

- [ ] Sitio web accesible en https://apkbuil-m0m474k-preview-4200.runable.site/
- [ ] Puedo registrarme con una cuenta nueva
- [ ] Puedo loguearme con mi cuenta
- [ ] Dashboard muestra mi información
- [ ] Puedo crear un build de MisAds
- [ ] Puedo ver los detalles del build creado
- [ ] Si soy admin, puedo acceder a /admin
- [ ] Panel admin muestra estadísticas correctas
- [ ] API /api/health responde OK
- [ ] Base de datos almacena los datos

---

## ⚡ Próximos Pasos

Una vez verificado todo arriba:

1. **Integración Expo EAS** (para builds reales de APK)
2. **Sistema de Descargas** (S3 storage para APKs)
3. **Notificaciones por Email** (cuando un APK está listo)
4. **Customización Avanzada** (más opciones de personalización)
5. **API Pública** (para que otros puedan crear builds)

---

**Estado:** ✅ LISTO PARA USAR  
**Última actualización:** Junio 16, 2026  
**Versión:** 1.0 Beta
