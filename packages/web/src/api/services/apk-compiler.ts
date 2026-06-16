/**
 * APK Compiler Service
 * Genera APKs personalizados basados en template pre-compilado
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import crypto from 'crypto';

interface APKConfig {
  appName: string;
  appBundle: string;
  version: string;
  primaryColor: string;
  secondaryColor: string;
  appIcon?: string;
  wortiseBannerId: string;
  wortiseInterstitialId: string;
  wortiseRewardedId: string;
}

interface CompileResult {
  success: boolean;
  buildId: string;
  apkPath: string;
  fileSize: number;
  error?: string;
}

class APKCompiler {
  private templatePath: string;
  private outputDir: string;
  private keystore: string;
  private keystorePassword: string;
  private keystoreAlias: string;

  constructor() {
    // Storage está en /home/user/apk-builder/storage
    const rootDir = '/home/user/apk-builder';
    this.templatePath = path.join(rootDir, 'storage/templates/misads-base.apk');
    this.outputDir = path.join(rootDir, 'storage/builds');
    this.keystore = path.join(rootDir, 'storage/keys/release.jks');
    this.keystorePassword = process.env.KEYSTORE_PASSWORD || 'apkbuilder@2026';
    this.keystoreAlias = process.env.KEYSTORE_ALIAS || 'release-key';

    // Crear directorios si no existen
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * Compila APK personalizado
   */
  async compile(config: APKConfig): Promise<CompileResult> {
    const buildId = this.generateBuildId();
    const buildDir = path.join(this.outputDir, buildId);

    try {
      console.log(`[APK Build ${buildId}] Iniciando compilación...`);

      // 1. Crear directorio de trabajo
      if (!fs.existsSync(buildDir)) {
        fs.mkdirSync(buildDir, { recursive: true });
      }

      // 2. Extraer template APK
      console.log(`[APK Build ${buildId}] Extrayendo template...`);
      const workDir = path.join(buildDir, 'work');
      this.extractAPK(this.templatePath, workDir);

      // 3. Personalizar recursos
      console.log(`[APK Build ${buildId}] Personalizando recursos...`);
      await this.customizeResources(workDir, config);

      // 4. Actualizar Wortise config
      console.log(`[APK Build ${buildId}] Configurando Wortise...`);
      await this.configureWortise(workDir, config);

      // 5. Reempaquetar APK
      console.log(`[APK Build ${buildId}] Reempaquetando APK...`);
      const unsignedAPK = path.join(buildDir, 'app-unsigned.apk');
      this.repackageAPK(workDir, unsignedAPK);

      // 6. Firmar APK
      console.log(`[APK Build ${buildId}] Firmando APK...`);
      const signedAPK = path.join(buildDir, 'app-signed.apk');
      this.signAPK(unsignedAPK, signedAPK);

      // 7. Alinear APK (zipalign)
      console.log(`[APK Build ${buildId}] Alineando APK...`);
      const alignedAPK = path.join(buildDir, 'app-release.apk');
      this.alignAPK(signedAPK, alignedAPK);

      // 8. Validar integridad
      console.log(`[APK Build ${buildId}] Validando integridad...`);
      const fileSize = this.validateAPK(alignedAPK);

      // 9. Limpiar archivos temporales
      console.log(`[APK Build ${buildId}] Limpiando archivos temporales...`);
      this.cleanup(workDir, unsignedAPK, signedAPK);

      console.log(`[APK Build ${buildId}] ✅ Compilación exitosa (${fileSize}MB)`);

      return {
        success: true,
        buildId,
        apkPath: alignedAPK,
        fileSize: Math.round(fileSize / (1024 * 1024) * 100) / 100,
      };
    } catch (error: any) {
      console.error(`[APK Build ${buildId}] ❌ Error:`, error.message);
      return {
        success: false,
        buildId,
        apkPath: '',
        fileSize: 0,
        error: error.message,
      };
    }
  }

  /**
   * Extrae APK template (ZIP)
   */
  private extractAPK(apkPath: string, outputDir: string): void {
    try {
      execSync(`unzip -q "${apkPath}" -d "${outputDir}"`, {
        stdio: 'pipe',
      });
    } catch (error) {
      throw new Error(`No se pudo extraer APK: ${error}`);
    }
  }

  /**
   * Personaliza recursos (strings, colors, icono)
   */
  private async customizeResources(
    workDir: string,
    config: APKConfig
  ): Promise<void> {
    // 1. Actualizar AndroidManifest.xml
    const manifestPath = path.join(workDir, 'AndroidManifest.xml');
    if (fs.existsSync(manifestPath)) {
      let manifest = fs.readFileSync(manifestPath, 'utf-8');

      // Cambiar package name
      manifest = manifest.replace(
        /package="[^"]*"/,
        `package="${config.appBundle}"`
      );

      fs.writeFileSync(manifestPath, manifest, 'utf-8');
    }

    // 2. Actualizar strings.xml
    const stringsPath = path.join(workDir, 'res/values/strings.xml');
    if (fs.existsSync(stringsPath)) {
      let strings = fs.readFileSync(stringsPath, 'utf-8');

      // Cambiar app_name
      strings = strings.replace(
        /<string name="app_name">[^<]*<\/string>/,
        `<string name="app_name">${this.escapeXML(config.appName)}</string>`
      );

      // Cambiar version
      strings = strings.replace(
        /<string name="app_version">[^<]*<\/string>/,
        `<string name="app_version">${config.version}</string>`
      );

      fs.writeFileSync(stringsPath, strings, 'utf-8');
    }

    // 3. Actualizar colors.xml
    const colorsPath = path.join(workDir, 'res/values/colors.xml');
    if (fs.existsSync(colorsPath)) {
      let colors = fs.readFileSync(colorsPath, 'utf-8');

      colors = colors.replace(
        /<color name="primary_color">[^<]*<\/color>/,
        `<color name="primary_color">${config.primaryColor}</color>`
      );

      colors = colors.replace(
        /<color name="secondary_color">[^<]*<\/color>/,
        `<color name="secondary_color">${config.secondaryColor}</color>`
      );

      fs.writeFileSync(colorsPath, colors, 'utf-8');
    }

    // 4. Reemplazar icono si existe
    if (config.appIcon) {
      const iconPath = path.join(workDir, 'res/drawable/ic_launcher.png');
      const iconDir = path.dirname(iconPath);

      if (!fs.existsSync(iconDir)) {
        fs.mkdirSync(iconDir, { recursive: true });
      }

      // Convertir base64 a PNG
      const buffer = Buffer.from(config.appIcon.split(',')[1] || config.appIcon, 'base64');
      fs.writeFileSync(iconPath, buffer);

      console.log('   ✓ Icono personalizado instalado');
    }
  }

  /**
   * Configura Wortise Ad Unit IDs
   */
  private async configureWortise(
    workDir: string,
    config: APKConfig
  ): Promise<void> {
    const wortiseConfigPath = path.join(workDir, 'assets/wortise-config.json');

    const wortiseConfig = {
      publisherId: process.env.WORTISE_PUBLISHER_ID || 'pub_a1b2c3d4e5f6g7h8',
      bannerAdUnitId: config.wortiseBannerId || process.env.WORTISE_BANNER_AD_UNIT_ID,
      interstitialAdUnitId: config.wortiseInterstitialId || process.env.WORTISE_INTERSTITIAL_AD_UNIT_ID,
      rewardedAdUnitId: config.wortiseRewardedId || process.env.WORTISE_REWARDED_AD_UNIT_ID,
    };

    // Crear directorio assets si no existe
    const assetsDir = path.join(workDir, 'assets');
    if (!fs.existsSync(assetsDir)) {
      fs.mkdirSync(assetsDir, { recursive: true });
    }

    fs.writeFileSync(
      wortiseConfigPath,
      JSON.stringify(wortiseConfig, null, 2),
      'utf-8'
    );

    console.log('   ✓ Wortise IDs configurados:', {
      bannerAdUnitId: wortiseConfig.bannerAdUnitId?.substring(0, 20) + '...',
      interstitialAdUnitId: wortiseConfig.interstitialAdUnitId?.substring(0, 20) + '...',
      rewardedAdUnitId: wortiseConfig.rewardedAdUnitId?.substring(0, 20) + '...',
    });
  }

  /**
   * Reempaqueta APK
   */
  private repackageAPK(workDir: string, outputPath: string): void {
    try {
      execSync(`cd "${workDir}" && zip -r -q "${outputPath}" .`, {
        stdio: 'pipe',
      });
    } catch (error) {
      throw new Error(`No se pudo reempaquetar APK: ${error}`);
    }
  }

  /**
   * Firma APK con keystore
   */
  private signAPK(inputAPK: string, outputAPK: string): void {
    try {
      execSync(
        `jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 -keystore "${this.keystore}" -storepass "${this.keystorePassword}" -keypass "${this.keystorePassword}" "${inputAPK}" "${this.keystoreAlias}"`,
        { stdio: 'pipe' }
      );

      // Copiar a salida firmada
      fs.copyFileSync(inputAPK, outputAPK);
    } catch (error) {
      throw new Error(`No se pudo firmar APK: ${error}`);
    }
  }

  /**
   * Alinea APK con zipalign
   */
  private alignAPK(inputAPK: string, outputAPK: string): void {
    try {
      execSync(`zipalign -v 4 "${inputAPK}" "${outputAPK}"`, {
        stdio: 'pipe',
      });
    } catch (error) {
      // zipalign puede no estar disponible, ignorar si falla
      fs.copyFileSync(inputAPK, outputAPK);
      console.warn('   ⚠️ zipalign no disponible, omitiendo alineación');
    }
  }

  /**
   * Valida integridad del APK
   */
  private validateAPK(apkPath: string): number {
    if (!fs.existsSync(apkPath)) {
      throw new Error('APK no encontrado después de compilación');
    }

    const stats = fs.statSync(apkPath);
    const fileSizeInBytes = stats.size;

    if (fileSizeInBytes < 1000000) {
      throw new Error('APK demasiado pequeño, compilación posiblemente incompleta');
    }

    return fileSizeInBytes;
  }

  /**
   * Limpia archivos temporales
   */
  private cleanup(workDir: string, ...filesToRemove: string[]): void {
    try {
      // Eliminar directorio de trabajo
      execSync(`rm -rf "${workDir}"`, { stdio: 'pipe' });

      // Eliminar archivos temporales
      for (const file of filesToRemove) {
        if (fs.existsSync(file)) {
          fs.unlinkSync(file);
        }
      }
    } catch (error) {
      console.warn('Error durante cleanup:', error);
    }
  }

  /**
   * Genera ID único para build
   */
  private generateBuildId(): string {
    return `build-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  }

  /**
   * Escapa caracteres especiales XML
   */
  private escapeXML(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}

export const apkCompiler = new APKCompiler();
