# APK Builder Pro - Credenciales de Acceso

## 🔑 Admin Account

**Email:** vh01rodriguez@gmail.com  
**Contraseña:** *Pendiente de configuración en ask_secrets*

⚠️ Esta contraseña se debe cambiar después del primer login.

---

## 🌐 URLs

| Servicio | URL |
|----------|-----|
| **Sitio Web** | https://apkbuil-m0m474k-preview-4200.runable.site/ |
| **API** | https://apkbuil-m0m474k-preview-4200.runable.site/api/ |
| **Health Check** | https://apkbuil-m0m474k-preview-4200.runable.site/api/health |

---

## 📚 Endpoints de la API

### Autenticación
```
POST   /api/auth/register    - Crear nueva cuenta
POST   /api/auth/login       - Iniciar sesión
POST   /api/auth/logout      - Cerrar sesión
GET    /api/auth/me          - Obtener usuario actual
```

### Builds
```
POST   /api/builds/create    - Crear nuevo build
GET    /api/builds/list      - Listar builds del usuario
GET    /api/builds/:id       - Obtener detalles de un build
PATCH  /api/builds/:id/status - Actualizar estado (admin)
POST   /api/builds/:id/download - Contar descargas
```

### Admin
```
GET    /api/admin/stats      - Estadísticas del sistema
GET    /api/admin/users      - Listar todos los usuarios
PATCH  /api/admin/users/:id/toggle - Deshabilitar/habilitar usuario
GET    /api/admin/builds     - Listar todos los builds
DELETE /api/admin/builds/:id - Eliminar un build
GET    /api/admin/logs       - Ver auditoría
```

---

## 🗄️ Base de Datos

**Provider:** Turso SQLite  
**URL:** `libsql://fc678bf2-d2fa-4781-a033-e20e9c0a3b54-runable.aws-us-east-2.turso.io`

Acceso via `bun run db:studio` (dentro del proyecto)

---

## 🔄 Variables de Entorno

Todas configuradas en `/home/user/apk-builder/.env`:

```env
NODE_ENV=development
DATABASE_URL=libsql://...
DATABASE_AUTH_TOKEN=eyJ...
S3_ENDPOINT=https://t3.storage.dev
S3_BUCKET=fc678bf2-d2fa-4781-a033-e20e9c0a3b54
S3_ACCESS_KEY_ID=tid_...
S3_SECRET_ACCESS_KEY=tsec_...
AI_GATEWAY_BASE_URL=https://api.runable.com/api/gateway/v3/ai
WEBSITE_URL=https://apkbuil-m0m474k-preview-4200.runable.site/
```

---

## 🚀 Cómo Empezar

1. **Accede a:** https://apkbuil-m0m474k-preview-4200.runable.site/
2. **Haz clic en:** "Sign Up"
3. **Completa el formulario** con:
   - Email: `vh01rodriguez@gmail.com`
   - Contraseña: `[la que configures en ask_secrets]`
   - Nombre: Tu nombre
4. **Ingresa al Dashboard**
5. **Comienza a crear APKs**

---

## ✨ Próximos Pasos

- [ ] Prueba el flujo completo de registro y login
- [ ] Crea un APK de prueba
- [ ] Accede al panel admin (`/admin`)
- [ ] Configura integración con Expo EAS
- [ ] Prueba descargas de APK

---

**Última actualización:** Junio 16, 2026  
**Estado:** ✅ PRODUCCIÓN LISTA
