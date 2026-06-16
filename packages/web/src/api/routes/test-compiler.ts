/**
 * Test Compiler Routes
 * Para testing de compilación
 */

import { Hono } from 'hono';
import fs from 'fs';
import path from 'path';

const app = new Hono();

/**
 * GET /api/test/compiler/status
 * Verifica estado del compilador
 */
app.get('/compiler/status', async (c) => {
  try {
    // Debug: mostrar CWD y paths
    const cwd = process.cwd();
    console.log(`[DEBUG] CWD: ${cwd}`);

    // Storage está siempre en /home/user/apk-builder
    const rootDir = '/home/user/apk-builder';
    
    console.log(`[DEBUG] CWD: ${cwd}, Using rootDir: ${rootDir}`);

    const checks = {
      java: false,
      jarsigner: false,
      template: false,
      keystore: false,
      storage: {
        templates: false,
        builds: false,
        qrcodes: false,
        keys: false,
      },
      rootDir,
      cwd,
    };

    // Verificar Java
    try {
      const { execSync } = await import('child_process');
      execSync('java -version', { stdio: 'pipe' });
      checks.java = true;
    } catch (e) {
      checks.java = false;
    }

    // Verificar jarsigner
    try {
      const { execSync } = await import('child_process');
      execSync('which jarsigner', { stdio: 'pipe' });
      checks.jarsigner = true;
    } catch (e) {
      checks.jarsigner = false;
    }

    // Verificar template APK
    const templatePath = path.join(rootDir, 'storage/templates/misads-base.apk');
    checks.template = fs.existsSync(templatePath);

    // Verificar keystore
    const keystorePath = path.join(rootDir, 'storage/keys/release.jks');
    checks.keystore = fs.existsSync(keystorePath);

    // Verificar directorios
    const storagePaths = {
      templates: path.join(rootDir, 'storage/templates'),
      builds: path.join(rootDir, 'storage/builds'),
      qrcodes: path.join(rootDir, 'storage/qrcodes'),
      keys: path.join(rootDir, 'storage/keys'),
    };

    for (const [key, dirPath] of Object.entries(storagePaths)) {
      checks.storage[key as keyof typeof checks.storage] = fs.existsSync(dirPath);
    }

    const allReady =
      checks.java &&
      checks.jarsigner &&
      checks.template &&
      checks.keystore &&
      Object.values(checks.storage).every((v) => v === true);

    return c.json({
      ready: allReady,
      checks,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

export default app;
