# 🤖 OPCIÓN 3: Compilar APK Automático con GitHub Actions

## ✅ Pasos (10 minutos)

### Paso 1: Crear Token de Expo

En https://expo.dev:
```
1. Login en https://expo.dev
2. Vai a Settings → Account
3. Scroll a "Personal access tokens" o "Tokens"
4. Click "Generate new token"
5. Nombre: "GitHub Actions Build"
6. Permisos: "Build, publish"
7. Click "Create"
8. Copia el token (ej: exu_2A1b2C3d...)
```

Guarda: `exu_...` (lo usarás en Step 4)

---

### Paso 2: Crear Repositorio GitHub

```
1. Vai a https://github.com/new
2. Name: "misads-app" (o similar)
3. Description: "MisAds - Gana dinero viendo ads"
4. Visibility: Public (o Private)
5. Click "Create repository"
```

Copia URL: `https://github.com/tu-usuario/misads-app.git`

---

### Paso 3: Subir Código

En tu máquina/terminal:
```bash
cd /home/user/apk-builder

# Inicializar git
git init
git add .
git commit -m "Initial commit: MisAds with auto-click"

# Conectar con GitHub
git remote add origin https://github.com/tu-usuario/misads-app.git
git branch -M main
git push -u origin main
```

---

### Paso 4: Agregar Token a GitHub Secrets

En https://github.com/tu-usuario/misads-app:
```
1. Click "Settings" (en pestaña del repo)
2. Click "Secrets and variables" → "Actions"
3. Click "New repository secret"
4. Name: EXPO_TOKEN
5. Value: exu_... (token del Step 1)
6. Click "Add secret"
```

---

### Paso 5: Verificar Workflow

El archivo `.github/workflows/build-apk.yml` ya existe.

Para verificar:
```
1. En GitHub repo, click "Actions"
2. Verás workflow "Build APK"
3. Debería estar en verde ✅
```

---

### Paso 6: Triggear Build

**Opción A: Automático (Recomendado)**
```
Cada push a main/master/develop → Compila automáticamente

git push origin main  # Triggea build
```

**Opción B: Manual**
```
En https://github.com/tu-usuario/misads-app:
1. Click "Actions"
2. Click "Build APK"
3. Click "Run workflow"
4. Click "Run workflow" (confirmar)
```

**Opción C: Tag Release**
```bash
git tag v1.0.0
git push origin v1.0.0
```
→ Compila automáticamente y crea Release

---

### Paso 7: Descargar APK

**Ubicación 1: Artifacts**
```
1. En GitHub → Actions
2. Click último workflow "Build APK"
3. Scroll a "Artifacts"
4. Click "misads-apk" → Descarga ZIP
5. Extrae MisAds-release.apk
```

**Ubicación 2: Releases** (si usaste tag)
```
1. En GitHub → Releases
2. Click v1.0.0
3. Download APK
```

---

### Paso 8: Instalar en Android

```
1. Transfiere APK a teléfono
2. Abre Files → navega a APK
3. Click → "Instalar"
4. Permite permiso
5. ✅ ¡Instalado!
```

---

## 📊 Flujo Automático

```
Tu código ↓
Git push ↓
GitHub Actions (12 min) ↓
✅ APK compilado ↓
Descargar APK ↓
Instalar en Android
```

---

## 🔍 Monitorear Build

En GitHub Actions:
```
1. Click "Actions"
2. Verás workflow en progreso
3. Estados:
   ✓ Setup Java
   ✓ Setup Node
   ✓ Install deps
   ✓ Build with EAS
   ✓ Upload APK
```

Si falla un step, GitHub te da error completo.

---

## 🆘 Troubleshooting

**Error: "EXPO_TOKEN not found"**
→ Verificar que agregaste secret en Step 4

**Error: "EAS build failed"**
→ Asegura token de Expo es válido
→ Intenta nuevamente

**Error: "Gradle SSL error"**
→ GitHub tiene SSL correcto, usará gradle cloud

**APK no descarga**
→ Puede estar en Artifacts o Releases
→ Intenta Build manual

---

## ✨ Ventajas

✅ Compilación automática
✅ Cada push = nuevo APK
✅ Historial de builds en GitHub
✅ Fácil de compartir (releases públicas)
✅ Sin configuración local de gradle
✅ CI/CD profesional

---

## 🚀 Próximos Pasos

1. **Hoy**: Configura Steps 1-4
2. **Después**: Sube código (Step 3)
3. **Auto**: GitHub compila cada push
4. **Semanal**: Descarga nuevo APK con mejoras

---

**Tiempo total: 15 min setup + 12 min build = 27 min primer APK**

Después, solo: `git push` → APK automático en 12 min.

