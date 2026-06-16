/**
 * APK Compiler Routes
 * Endpoints para compilar y descargar APKs personalizados
 */

import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { db, client } from '../database';
import { builds, buildLogs } from '../database/schema';
import { eq, desc } from 'drizzle-orm';
import { apkBuilderNative } from '../services/apk-builder-native';
import { qrGenerator } from '../services/qr-generator';
import fs from 'fs';
import path from 'path';

const app = new Hono();

// Helper: Get user ID from token
function getUserIdFromToken(token: string): number | null {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId] = decoded.split(':');
    return Number(userId);
  } catch {
    return null;
  }
}

// Helper: Get base URL
function getBaseUrl(c: any): string {
  const origin = c.req.header('origin') || 'http://localhost:4200';
  return origin;
}

/**
 * POST /api/compiler/build
 * Compila un APK personalizado
 */
app.post('/build', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const body = await c.req.json();
    const {
      appName,
      appBundle,
      version = '1.0.0',
      primaryColor = '#2563EB',
      secondaryColor = '#10B981',
      appIcon,
      buildType = 'generic', // 'misads' o 'generic'
      wortiseBannerId,
      wortiseInterstitialId,
      wortiseRewardedId,
    } = body;

    // Validación básica
    if (!appName || !appBundle) {
      return c.json(
        { error: 'App name and bundle ID are required' },
        400
      );
    }

    if (!wortiseBannerId || !wortiseInterstitialId || !wortiseRewardedId) {
      return c.json(
        { error: 'Wortise Ad Unit IDs are required' },
        400
      );
    }

    console.log(`[USER ${userId}] Iniciando compilación de APK: ${appName}`);

    // Crear registro de build en BD
    const now = Math.floor(Date.now() / 1000); // Unix timestamp
    
    // Use raw SQL to avoid Drizzle's auto-increment ID issue
    const insertResult = await client.execute({
      sql: `INSERT INTO builds (user_id, build_name, app_name, app_bundle, version, primary_color, secondary_color, app_icon, wortise_banner_id, wortise_interstitial_id, wortise_rewarded_id, status, created_at, updated_at, download_count)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        userId,
        buildType,
        appName,
        appBundle,
        version,
        primaryColor,
        secondaryColor,
        appIcon || null,
        wortiseBannerId,
        wortiseInterstitialId,
        wortiseRewardedId,
        'building',
        now,
        now,
        0
      ]
    });

    const buildId = Number(insertResult.lastInsertRowid);

    // Agregar log inicial
    await db.insert(buildLogs).values({
      buildId,
      level: 'info',
      message: 'Build iniciado - compilando APK',
      timestamp: now,
    });

    // Compilar APK en background
    (async () => {
      try {
        const buildResult = await apkBuilderNative.build({
          appName,
          appBundle,
          version,
          primaryColor,
          secondaryColor,
          appIcon,
          wortiseBannerId,
          wortiseInterstitialId,
          wortiseRewardedId,
        });

        // Verificar compatibilidad con resultado anterior
        const compileResult = {
          success: buildResult.success,
          buildId: '',
          apkPath: buildResult.apkPath,
          fileSize: buildResult.fileSize,
          error: buildResult.error,
        };

        if (!compileResult.success) {
          throw new Error(
            compileResult.error || 'APK compilation failed'
          );
        }

        // Generar QR con URL de descarga
        const baseUrl = process.env.BASE_URL || 'https://apkbuil-m0m474k-preview-4200.runable.site';
        const downloadUrl = `${baseUrl}/api/compiler/download/${buildId}`;

        const qrResult = await qrGenerator.generate({
          url: downloadUrl,
          size: 300,
        });

        if (!qrResult.success) {
          throw new Error('QR generation failed');
        }

        // Guardar URL de descarga y QR en BD
        await db
          .update(builds)
          .set({
            status: 'success',
            downloadUrl,
            qrCodeUrl: `/api/compiler/qr/${buildId}.png`,
            fileSize: Math.round(compileResult.fileSize),
            updatedAt: new Date(),
          })
          .where(eq(builds.id, buildId));

        // Guardar QR en archivo
        const qrFileName = `qr-${buildId}.png`;
        const qrPath = path.join(process.cwd(), 'storage/qrcodes', qrFileName);
        
        if (!fs.existsSync(path.dirname(qrPath))) {
          fs.mkdirSync(path.dirname(qrPath), { recursive: true });
        }
        
        const base64Data = qrResult.base64.replace('data:image/png;base64,', '');
        fs.writeFileSync(qrPath, Buffer.from(base64Data, 'base64'));

        // Log de éxito
        await db.insert(buildLogs).values({
          buildId,
          level: 'info',
          message: `APK compilado exitosamente (${compileResult.fileSize}MB)`,
          timestamp: new Date(),
        });

        console.log(`[BUILD ${buildId}] ✅ Compilación exitosa`);
      } catch (error: any) {
        console.error(`[BUILD ${buildId}] ❌ Error:`, error.message);

        // Actualizar estado a failed
        await db
          .update(builds)
          .set({
            status: 'failed',
            errorMessage: error.message,
            updatedAt: new Date(),
          })
          .where(eq(builds.id, buildId));

        // Log de error
        await db.insert(buildLogs).values({
          buildId,
          level: 'error',
          message: `Compilación fallida: ${error.message}`,
          timestamp: new Date(),
        });
      }
    })();

    return c.json(
      {
        message: 'Build iniciado',
        buildId,
        status: 'building',
        estimatedTime: '30 segundos',
      },
      202
    );
  } catch (error: any) {
    console.error('[Compiler] Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /api/compiler/build/:buildId
 * Obtiene estado y detalles de un build
 */
app.get('/build/:buildId', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const buildId = Number(c.req.param('buildId'));

    const buildList = await db
      .select()
      .from(builds)
      .where(eq(builds.id, buildId));

    if (buildList.length === 0) {
      return c.json({ error: 'Build not found' }, 404);
    }

    const build = buildList[0];

    // Verificar que el usuario es dueño del build
    if (build.userId !== userId) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    // Obtener logs del build
    const logs = await db
      .select()
      .from(buildLogs)
      .where(eq(buildLogs.buildId, buildId))
      .orderBy(buildLogs.timestamp);

    return c.json({
      build,
      logs,
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /api/compiler/download/:buildId
 * Descarga el APK compilado
 */
app.get('/download/:buildId', async (c) => {
  try {
    const buildId = Number(c.req.param('buildId'));

    const buildList = await db
      .select()
      .from(builds)
      .where(eq(builds.id, buildId));

    if (buildList.length === 0) {
      return c.json({ error: 'Build not found' }, 404);
    }

    const build = buildList[0];

    if (build.status !== 'success') {
      return c.json(
        { error: `Build status is ${build.status}, cannot download` },
        400
      );
    }

    // Ruta del APK compilado
    const apkPath = path.join(
      process.cwd(),
      `storage/builds/build-${buildId}/app-release.apk`
    );

    // Buscar archivo APK en el directorio del build
    const buildDir = path.join(
      process.cwd(),
      'storage/builds'
    );

    if (!fs.existsSync(buildDir)) {
      return c.json({ error: 'Build directory not found' }, 404);
    }

    // Buscar el directorio más reciente del build
    let apkFile = null;
    const dirs = fs.readdirSync(buildDir);

    for (const dir of dirs) {
      const dirPath = path.join(buildDir, dir);
      const stats = fs.statSync(dirPath);

      if (stats.isDirectory()) {
        const apkCheck = path.join(dirPath, 'app-release.apk');
        if (fs.existsSync(apkCheck)) {
          apkFile = apkCheck;
          break;
        }
      }
    }

    if (!apkFile || !fs.existsSync(apkFile)) {
      return c.json({ error: 'APK file not found' }, 404);
    }

    // Incrementar contador de descargas
    await db
      .update(builds)
      .set({
        downloadCount: (build.downloadCount || 0) + 1,
        updatedAt: new Date(),
      })
      .where(eq(builds.id, buildId));

    // Retornar archivo APK
    const fileBuffer = fs.readFileSync(apkFile);
    const fileName = `${build.appName}-${build.version}.apk`;

    return c.newResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    });
  } catch (error: any) {
    console.error('[Download] Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /api/compiler/qr/:filename
 * Obtiene imagen QR del build
 */
app.get('/qr/:filename', async (c) => {
  try {
    const filename = c.req.param('filename');

    // Validar nombre de archivo
    if (!filename.match(/^qr-\d+\.png$/)) {
      return c.json({ error: 'Invalid filename' }, 400);
    }

    const qrPath = path.join(
      process.cwd(),
      'storage/qrcodes',
      filename
    );

    if (!fs.existsSync(qrPath)) {
      return c.json({ error: 'QR not found' }, 404);
    }

    const fileBuffer = fs.readFileSync(qrPath);

    return c.newResponse(fileBuffer, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /api/compiler/download-misads
 * Descarga el APK de MisAds (sin compilar, directamente)
 */
app.get('/download-misads', async (c) => {
  try {
    // Ruta del template APK de MisAds
    const apkPath = path.join(
      '/home/user/apk-builder/storage/templates',
      'misads-base.apk'
    );

    if (!fs.existsSync(apkPath)) {
      return c.json({ error: 'APK file not found on server' }, 404);
    }

    // Leer archivo APK
    const fileBuffer = fs.readFileSync(apkPath);
    const fileName = 'MisAds.apk';

    // Log de descarga
    console.log(`[DOWNLOAD] MisAds APK - ${fileBuffer.length} bytes`);

    return c.newResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: any) {
    console.error('[Download MisAds] Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
