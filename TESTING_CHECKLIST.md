# 🎯 APK Builder Pro - Testing Checklist

## 🐛 Bug Solucionado
✅ **Login authentication error "Not authenticated"**
- **Problema:** Después de login, usuario era redirigido a "/" con error
- **Causa:** Cookies sin `SameSite` y `Secure` flags para HTTPS
- **Solución:** Actualizar `setCookie/deleteCookie` en endpoints de auth

---

## ✅ Cambios Verificados (Localhost)

### 1. Register Flow
```
✅ Email + Password + Name → Usuario creado
✅ Token retornado
✅ Cookie auth_token seteada con SameSite=Lax
```

### 2. Login Flow
```
✅ Email + Password → Login exitoso
✅ Cookie auth_token seteada
✅ /api/auth/me retorna user data
```

### 3. Logout Flow
```
✅ POST /api/auth/logout → Cookie deleted
✅ Siguiente /api/auth/me → 401 Unauthorized
```

---

## 🌐 Ahora Prueba en HTTPS/Preview

### Step 1: Accede al sitio
👉 https://apkbuil-m0m474k-preview-4200.runable.site/

### Step 2: Abre Developer Tools (F12)
- Tab: **Application**
- Section: **Cookies**
- Domain: **apkbuil-m0m474k-preview-4200.runable.site**

### Step 3: Sign Up
1. Click "Don't have an account? Sign up"
2. Ingresa:
   - Name: `Tu Nombre`
   - Email: `tu@email.com`
   - Password: `TuPassword123`
3. Click "Sign Up"

**Verificar en DevTools:**
- Debe aparecer cookie `auth_token`
- SameSite: `Lax`
- Secure: `checked` ✅

### Step 4: Dashboard
**Esperado:**
```
✅ No hay error "Not authenticated"
✅ Página muestra "Welcome, Tu Nombre"
✅ Dos botones: "Build MisAds APK" y "Build Custom App"
✅ Sección "Your Builds" vacía (sin builds aún)
```

### Step 5: Sign In (Next Time)
1. Refresh página o ir a home
2. Click "Already have an account? Sign in"
3. Ingresa email + password
4. Click "Sign In"

**Esperado:**
```
✅ Redirige directamente al dashboard
✅ Cookie `auth_token` existe en cookies
✅ No hay error
```

### Step 6: Admin Panel (Optional)
Para acceder a `/admin`:
```bash
# Desde localhost/terminal:
curl -X POST http://localhost:4200/api/setup/make-admin/tu@email.com

# Luego en el sitio:
# 1. Haz login
# 2. Deberías ver botón "Admin Panel" en header
# 3. Click → acceso a admin panel
```

---

## 📋 Checklist de Validación

### Flujo de Registro
- [ ] Signup page carga
- [ ] Ingresa todos los campos
- [ ] Click Sign Up
- [ ] NO hay error
- [ ] Redirige a dashboard
- [ ] DevTools muestra cookie auth_token

### Flujo de Login
- [ ] Login page carga  
- [ ] Ingresa email + password
- [ ] Click Sign In
- [ ] NO hay error "Not authenticated"
- [ ] Redirige a dashboard
- [ ] Nombre de usuario aparece en header

### Flujo de Logout
- [ ] Botón "Logout" en header funciona
- [ ] Redirige a login page
- [ ] Cookie auth_token es eliminada (DevTools)
- [ ] No puede acceder a /dashboard sin login

### Persistencia de Sesión
- [ ] Login → Dashboard
- [ ] Refresh página (F5)
- [ ] Sigue en dashboard (no redirige a login)
- [ ] Nombre de usuario permanece visible

---

## 🚀 Si Todo Funciona
1. ✅ Auth está LISTO para producción
2. ✅ Puedes continuar con:
   - Testing de builder (MisAds + Generic)
   - Testing de admin panel
   - Deployments

## 🐛 Si Hay Problemas
Reporta:
- ❌ Error exacto (screenshot de DevTools Console)
- ❌ Cookie data (screenshot de Application → Cookies)
- ❌ Steps para reproducir

---

## 📞 Support Info

**Server Status:**
- Port: 4200
- Tmux session: `apk`
- Files: `/home/user/apk-builder`

**Test Scripts:**
```bash
cd /home/user/apk-builder
./QUICK_TEST.sh              # Prueba rápida en localhost
cat VERIFICACION_AUTH_FIX.md # Detalles del fix
```

