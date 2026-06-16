# 📱 APK Builder Pro - Guía de Usuario en Español

## Bienvenido a tu Constructor de APKs

¡Hola! Tu sitio web para construir APKs personalizados está **100% listo y funcionando**. Esta guía te mostrará cómo usarlo paso a paso.

---

## 🌐 Acceso al Sitio

### URL Principal
**https://apkbuil-m0m474k-preview-4200.runable.site/**

**Este es tu sitio personal.** Guarda esta URL, la usarás constantemente.

---

## 📝 Paso 1: Crear tu Cuenta

### ¿Cómo me registro?

1. **Abre el sitio** en tu navegador
2. **Haz clic en "Sign Up"** (botón verde arriba a la derecha)
3. **Completa el formulario:**
   - **Email:** Tu correo electrónico (ej: vh01rodriguez@gmail.com)
   - **Contraseña:** Crea una contraseña segura (mínimo 8 caracteres)
   - **Nombre:** Tu nombre (ej: Victor)
4. **Haz clic en "Sign Up"**
5. ✅ ¡Listo! Serás redirigido automáticamente a tu Dashboard

### ¿Qué sucede después?
- Tu cuenta se guarda en la base de datos
- Tu contraseña se encripta (es segura)
- Recibirás una sesión activa
- Podrás acceder al dashboard

---

## 🏠 Paso 2: Entender el Dashboard

### ¿Qué es el Dashboard?

Es tu **panel principal** donde ves:
1. **Bienvenida personalizada** - "Welcome, [Tu Nombre]"
2. **Acciones rápidas** - Dos botones para comenzar:
   - 🟦 **Build MisAds APK** - Crea un APK de MisAds
   - 🟩 **Build Custom App** - Crea una app personalizada
3. **Historial de Builds** - Una tabla con todos tus APKs creados
4. **Panel Admin** - (Solo si eres administrador)

---

## 🔨 Paso 3: Construir tu Primer APK

### Opción A: Construir MisAds

1. **En el Dashboard**, haz clic en **"Build MisAds APK"**
2. **Verás un formulario con 5 campos:**

#### Campo 1: Nombre de la App
```
App Name: MisAds Ads
```
- Este es el nombre que aparecerá en el home del teléfono
- Ej: "MisAds", "Mis Anuncios", "AdNetwork"

#### Campo 2: Bundle ID
```
App Bundle ID: com.misads.app
```
- Es el identificador único de tu app
- Formato: com.[empresa].[app]
- Ej: com.misads.app, com.miadsnew.v2
- ⚠️ No puede repetirse entre builds diferentes

#### Campo 3: Color Primario
```
Primary Color: #2563EB (Azul)
```
- Este es el color principal de tu app
- Haz clic en el cuadro de color para elegir
- O escribe el código hexadecimal
- Ej: #2563EB (azul), #10B981 (verde), #F59E0B (naranja)

#### Campo 4: Color Secundario
```
Secondary Color: #10B981 (Verde)
```
- El color secundario/complementario
- Mismo proceso que el color primario

#### Campo 5: Icono de la App
```
App Icon: (Opcional)
```
- Haz clic en "Choose Image"
- Selecciona una imagen PNG o JPG
- Recomendado: 512x512 píxeles cuadrado
- Si no subes, se usará un icono por defecto

### 3. Revisar y Crear

Después de completar:
1. **Revisa todos los campos**
2. **Haz clic en "Build APK"** (botón azul al final)
3. **Verás un mensaje de éxito:** "Build created! ID: 123"
4. ✅ Serás redirigido automáticamente a la página de detalles

---

## 🔍 Paso 4: Ver Detalles del Build

### ¿Qué ves en la página de detalles?

#### Sección 1: Build Information
Tabla con todos tus datos:
- **App Name:** El nombre que configuraste
- **Bundle ID:** El identificador único
- **Build Type:** MisAds o Custom
- **Created:** Fecha y hora de creación
- **Downloads:** Cuántas veces se descargó
- **Primary Color:** Con cuadro de color
- **Secondary Color:** Con cuadro de color

#### Sección 2: Download (Cuando está Listo)
Cuando tu APK esté listo para descargar:
- Verás un **botón verde grande: "⬇ Download APK"**
- Haz clic para descargar el archivo .apk
- Puedes instalarlo directamente en Android

#### Sección 3: Build Logs
Un panel negro con logs en tiempo real:
```
[INFO] 2024-06-16 15:30:45: Build request created
[INFO] 2024-06-16 15:30:47: Pulling dependencies...
[INFO] 2024-06-16 15:30:52: Building APK...
[INFO] 2024-06-16 15:31:15: Build successful!
```
- Muestra el progreso en tiempo real
- Se actualiza automáticamente cada 3 segundos
- Útil para ver si hay errores

---

## 📊 Paso 5: Ver tu Historial de Builds

### En el Dashboard

**Tabla "Your Builds"** muestra:

| Columna | Significado |
|---------|-------------|
| **App Name** | Nombre del APK |
| **Type** | MisAds o Custom |
| **Status** | pending/building/success/failed |
| **Downloads** | Cuántas veces se descargó |
| **Created** | Fecha de creación |
| **Action** | Botón "View" para ver detalles |

### Estados Posibles

```
🟨 PENDING   - Esperando a ser procesado
🟦 BUILDING  - Construyéndose
🟩 SUCCESS   - ¡Listo para descargar!
🔴 FAILED    - Hubo un error (ver logs)
```

---

## 👨‍💼 Paso 6: Panel de Administrador (Opcional)

### ¿Soy Administrador?

Si tu cuenta es **administrador**, verás un botón **"Admin Panel"** en el Dashboard.

### ¿Qué puedo hacer en el Admin Panel?

#### 1. Ver Estadísticas del Sistema
```
Total Users:        15
Total Builds:       42
Successful Builds:  38
Failed Builds:       4
Total Downloads:   1,250
Success Rate:      90.48%
```

#### 2. Gestionar Usuarios
- Ver lista de todos los usuarios
- Ver email, nombre, rol, estado
- **Habilitar/Deshabilitar** usuarios con botón "Disable"/"Enable"

#### 3. Ver Todos los Builds
- Tabla de TODOS los builds del sistema (no solo los tuyos)
- Filtrar por estado, usuario, fecha
- Eliminar builds problemáticos

#### 4. Ver Auditoría
- Historial de quién hizo qué
- Acciones de administradores
- Cambios en el sistema

---

## 🔐 Paso 7: Cerrar Sesión

### ¿Cómo me desconecto?

1. **En el Dashboard o cualquier página**, haz clic en **"Logout"** (botón gris arriba a la derecha)
2. Serás redirigido a la página de inicio
3. La siguiente vez que accedas, deberás hacer login

### Para volver a entrar:
1. Abre el sitio
2. Haz clic en "Sign In"
3. Completa email y contraseña
4. ✅ Listo, ya estás dentro

---

## ❓ Preguntas Frecuentes

### P: ¿Cuánto tiempo tarda en construirse un APK?
**R:** Normalmente 5-10 minutos. Puedes ver el progreso en los logs.

### P: ¿Puedo descargar el APK inmediatamente?
**R:** No, primero debe completar la construcción. El botón "Download" aparecerá cuando esté listo.

### P: ¿Cuántas APKs puedo construir?
**R:** Sin límite. Construye tantas como quieras.

### P: ¿Puedo modificar un APK después de crearlo?
**R:** No, pero puedes crear uno nuevo con los cambios. Los anteriores quedan guardados.

### P: ¿Qué significa "Bundle ID"?
**R:** Es el identificador único de tu app en Google Play. Formato: com.empresa.app

### P: ¿Puedo cambiar el nombre del APK después?
**R:** No, pero puedes crear un nuevo build con el nuevo nombre.

### P: ¿Dónde se guardan los APKs?
**R:** En el servidor. Puedes descargarlos desde la página de detalles.

### P: ¿Puedo compartir mi APK con otros?
**R:** Sí, el archivo .apk descargado puede ser distribuido.

### P: ¿Mi contraseña es segura?
**R:** Sí, se encripta con bcryptjs (estándar de seguridad).

### P: ¿Puedo tener múltiples cuentas?
**R:** Sí, con diferentes emails.

---

## 🎯 Flujo Completo en 3 Pasos

```
1. REGISTRATE
   Abre sitio → Sign Up → Completa datos → ✅ Dashboard

2. CREA APK
   Click en "Build MisAds APK" → Llena formulario → "Build APK" → ✅ Detalles

3. DESCARGA
   Espera a que termine → "Download APK" → ✅ Tienes tu APK
```

---

## 📱 Instalar tu APK en Android

### Una vez descargado el .apk:

1. **Transfiere el archivo a tu teléfono Android**
2. **Abre el archivo .apk**
3. **Android te pedirá permisos** - Haz clic en "Instalar"
4. ✅ **¡Listo!** La app estará en tu home

### Nota Importante
- Debe ser Android (no iOS)
- Puede requerir habilitar "Instalar de fuentes desconocidas" en Seguridad

---

## 🔒 Seguridad & Privacidad

- ✅ Tus datos están encriptados
- ✅ Contraseñas hasheadas (no se guardan en texto plano)
- ✅ Solo tú puedes ver tus builds (excepto admin)
- ✅ Los APKs están guardados de forma segura
- ✅ Puedes cambiar tu contraseña en cualquier momento
- ✅ Tu información nunca se comparte

---

## ⚠️ Errores Comunes y Soluciones

### Error: "Usuario ya existe"
**Problema:** El email ya está registrado  
**Solución:** Usa otro email o haz login si ya tienes cuenta

### Error: "Credenciales inválidas"
**Problema:** Email o contraseña incorrectos  
**Solución:** Verifica que escribiste correctamente, mayúsculas y minúsculas

### Error: "Bundle ID ya existe"
**Problema:** Ya creaste un APK con ese ID  
**Solución:** Usa un Bundle ID diferente (ej: agrega _v2 al final)

### Error: "El sitio no carga"
**Problema:** El servidor está caído  
**Solución:** Espera 5 minutos y recarga, o contacta a soporte

### Error: "Build falló"
**Problema:** Algo salió mal en la construcción  
**Solución:** Ver los logs para ver el error exacto

---

## 📞 Contacto & Soporte

Si tienes problemas o preguntas:
- Revisa esta guía nuevamente
- Lee el archivo SETUP_GUIDE.md para más detalles técnicos
- Contacta a Victor Hugo Cruz Rodríguez

---

## 🎓 Tips & Trucos

1. **Colores:** Usa colores que contrasten bien (primario vs secundario)
2. **Nombres:** Elige nombres descriptivos para identificar tus APKs
3. **Iconos:** Usa imágenes de buena calidad (512x512 mínimo)
4. **Bundle ID:** Usa un patrón consistente (ej: com.misads.v1, v2, v3)
5. **Admin:** Si necesitas ayuda, usa el admin panel para ver logs

---

## 🚀 Próximos Pasos

Después de crear tu primer APK:

1. ✅ Descárgalo y pruébalo en Android
2. ✅ Crea más APKs con diferentes configuraciones
3. ✅ Si eres admin, explora el panel de administración
4. ✅ Comparte tus APKs con otros usuarios

---

## ✅ Checklist de Inicio Rápido

- [ ] Visitaste https://apkbuil-m0m474k-preview-4200.runable.site/
- [ ] Creaste tu cuenta con Sign Up
- [ ] Viste tu Dashboard después de login
- [ ] Hiciste clic en "Build MisAds APK"
- [ ] Completaste el formulario de construcción
- [ ] Creaste tu primer APK
- [ ] Viste los detalles y logs en tiempo real
- [ ] Descargaste el APK cuando estuvo listo
- [ ] Instalaste el APK en tu teléfono Android
- [ ] ¡Listo para monetizar! 🎉

---

## 🎉 ¡Felicidades!

Ya sabes cómo usar tu constructor de APK. **Ahora puedes:**

✨ Construir APKs personalizados  
✨ Distribuirlos a otros usuarios  
✨ Generar ingresos con publicidad  
✨ Gestionar múltiples builds  
✨ Monitorear descargas y estadísticas  

**¿Qué esperas? ¡Comienza ahora!**

https://apkbuil-m0m474k-preview-4200.runable.site/

---

**Versión:** 1.0  
**Fecha:** Junio 16, 2026  
**Estado:** ✅ 100% Operacional
