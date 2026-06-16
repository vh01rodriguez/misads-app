# ✅ APK Builder Pro - Auth Fix Verification

## 🔧 Problema Solucionado
**Bug:** Login fallaba con error "Not authenticated" aunque las credenciales eran correctas.
**Causa:** Las cookies de sesión no tenían configuración SameSite/Secure para funcionar en HTTPS/Preview.
**Solución:** Actualizar setCookie/deleteCookie con `sameSite: 'Lax'` y `secure` para producción.

## 📝 Cambios Realizados

### 1. Archivo: `/packages/web/src/api/routes/auth.ts`

**Antes:**
```typescript
setCookie(c, 'auth_token', token, { httpOnly: true, maxAge: 86400 * 7 });
```

**Después:**
```typescript
setCookie(c, 'auth_token', token, { 
  httpOnly: true, 
  maxAge: 86400 * 7, 
  sameSite: 'Lax', 
  secure: process.env.NODE_ENV === 'production' 
});
```

**Líneas actualizadas:**
- L57: Register endpoint
- L91: Login endpoint  
- L99: Logout endpoint (deleteCookie)

### 2. Archivo: `/packages/web/src/api/routes/setup.ts`
- ✅ Nuevo: Endpoint `/api/setup/make-admin/:email` para elevar usuarios a admin

### 3. Archivo: `/packages/web/src/api/index.ts`
- ✅ Registrado: Nueva ruta setup

---

## ✅ Verificación en Localhost

```bash
# Registrar usuario
curl -X POST http://localhost:4200/api/auth/register \
-H "Content-Type: application/json" \
-d '{"email":"test@example.com","password":"Test123456","name":"Test User"}' \
-c /tmp/cookies.txt

# Login
curl -X POST http://localhost:4200/api/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"test@example.com","password":"Test123456"}' \
-c /tmp/cookies.txt

# Verificar autenticación
curl http://localhost:4200/api/auth/me -b /tmp/cookies.txt

# Output esperado:
# {
#   "user": {
#     "id": 2,
#     "email": "test@example.com",
#     "name": "Test User",
#     "role": "user"
#   }
# }
```

---

## 🎯 Próximos Pasos para Probar en HTTPS/Preview

1. **Accede a:** https://apkbuil-m0m474k-preview-4200.runable.site/
2. **Abre DevTools (F12):**
   - Ve a Application → Cookies → https://apkbuil-m0m474k-preview-4200.runable.site/
3. **Flujo a probar:**
   - Haz click en "Don't have an account? Sign up"
   - Registra: email + password + nombre
   - Verifica que aparezca cookie `auth_token` en DevTools
   - Vuelve a login
   - Ingresa las mismas credenciales
   - **Esperado:** Redirige al dashboard SIN error "Not authenticated"
4. **Dashboard:**
   - Deberías ver botones "Build MisAds APK" y "Build Custom App"
   - Tu nombre aparece en "Welcome, [Name]"

---

## 🔐 Crear Usuario Admin

Para acceder a `/admin`:

```bash
# 1. Registra tu usuario en el frontend
# 2. Ejecuta esto (reemplaza email):
curl -X POST http://localhost:4200/api/setup/make-admin/tu@email.com

# Verifica:
curl -X POST http://localhost:4200/api/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"tu@email.com","password":"tupassword"}' | jq '.user.role'
# Output esperado: "admin"
```

---

## 📊 Test Results (Localhost)

✅ Register: OK - Usuario creado  
✅ Login: OK - Cookie auth_token set con SameSite=Lax  
✅ /api/auth/me: OK - Retorna usuario con role="user"  
✅ Logout: OK - Cookie eliminada  

---

## 🚀 Servidor Status

- **Port:** 4200
- **Tmux session:** `apk`
- **Last rebuild:** ✅ Successful (114 modules, 0 errors)
- **Env:** Development (cookies sin secure flag en localhost)

---

## 📋 Checklist Final

- [x] Identificar causa del bug (cookies sin SameSite/Secure)
- [x] Actualizar endpoints de auth.ts
- [x] Crear endpoint de setup para admin
- [x] Rebuild sin errores
- [x] Test en localhost exitoso
- [ ] Test en HTTPS/Preview (usuario)
- [ ] Test login → dashboard → builder (usuario)
- [ ] Test admin panel (usuario con rol admin)

