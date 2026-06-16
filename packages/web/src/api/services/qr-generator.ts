/**
 * QR Code Generator Service
 * Genera códigos QR para URLs de descarga de APK
 */

import fs from 'fs';
import path from 'path';

interface QRConfig {
  url: string;
  size?: number;
  color?: string;
  backgroundColor?: string;
}

interface QRResult {
  success: boolean;
  base64: string;
  pngPath: string;
  error?: string;
}

class QRGenerator {
  private qrOutputDir: string;

  constructor() {
    const rootDir = '/home/user/apk-builder';
    this.qrOutputDir = path.join(rootDir, 'storage/qrcodes');
    if (!fs.existsSync(this.qrOutputDir)) {
      fs.mkdirSync(this.qrOutputDir, { recursive: true });
    }
  }

  /**
   * Genera código QR para URL de descarga
   */
  async generate(config: QRConfig): Promise<QRResult> {
    try {
      const {
        url,
        size = 200,
        color = '000000',
        backgroundColor = 'FFFFFF',
      } = config;

      // Validar URL
      if (!url || !url.startsWith('http')) {
        throw new Error('URL inválida para QR');
      }

      // Usar Google Charts API para generar QR (alternativa simple)
      // En producción, usar qrcode library para mejor control
      const qrUrl = this.generateQRUrl(url, size, color, backgroundColor);

      // Descargar y guardar QR como PNG
      const qrFileName = `qr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`;
      const qrPath = path.join(this.qrOutputDir, qrFileName);

      // Para MVP simple, usar Google Charts
      const base64 = await this.downloadQRAsBase64(qrUrl);

      // Guardar PNG
      fs.writeFileSync(qrPath, Buffer.from(base64, 'base64'));

      console.log(`✓ QR generado: ${qrFileName}`);

      return {
        success: true,
        base64: `data:image/png;base64,${base64}`,
        pngPath: qrPath,
      };
    } catch (error: any) {
      console.error('Error generando QR:', error.message);
      return {
        success: false,
        base64: '',
        pngPath: '',
        error: error.message,
      };
    }
  }

  /**
   * Genera URL para Google Charts QR API
   */
  private generateQRUrl(
    text: string,
    size: number,
    color: string,
    bgColor: string
  ): string {
    const encodedText = encodeURIComponent(text);
    const qrSize = `${size}x${size}`;

    // Google Charts API (simple y sin dependencias)
    return `https://chart.googleapis.com/chart?chs=${qrSize}&chld=L|0&cht=qr&chl=${encodedText}&choe=UTF-8`;
  }

  /**
   * Descarga QR y lo convierte a base64
   */
  private async downloadQRAsBase64(qrUrl: string): Promise<string> {
    try {
      // Usar fetch si está disponible
      if (typeof fetch === 'undefined') {
        // Fallback: usar node-fetch o similar
        const http = qrUrl.startsWith('https') ? require('https') : require('http');
        
        return new Promise((resolve, reject) => {
          http.get(qrUrl, (response: any) => {
            let data = '';
            response.setEncoding('binary');

            response.on('data', (chunk: any) => {
              data += chunk;
            });

            response.on('end', () => {
              const base64 = Buffer.from(data, 'binary').toString('base64');
              resolve(base64);
            });

            response.on('error', reject);
          });
        });
      } else {
        const response = await fetch(qrUrl);
        const blob = await response.blob();
        const arrayBuffer = await blob.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        return buffer.toString('base64');
      }
    } catch (error) {
      throw new Error(`No se pudo descargar QR: ${error}`);
    }
  }

  /**
   * Genera QR usando librería qrcode (si está disponible)
   * Alternativa más robusta
   */
  async generateAdvanced(config: QRConfig): Promise<QRResult> {
    try {
      // Intenta usar qrcode library si está instalada
      const QRCode = require('qrcode');

      const qrFileName = `qr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`;
      const qrPath = path.join(this.qrOutputDir, qrFileName);

      // Generar QR con opciones avanzadas
      await QRCode.toFile(qrPath, config.url, {
        errorCorrectionLevel: 'H',
        type: 'image/png',
        width: config.size || 200,
        margin: 2,
        color: {
          dark: `#${config.color || '000000'}`,
          light: `#${config.backgroundColor || 'FFFFFF'}`,
        },
      });

      // Convertir a base64
      const fileBuffer = fs.readFileSync(qrPath);
      const base64 = fileBuffer.toString('base64');

      return {
        success: true,
        base64: `data:image/png;base64,${base64}`,
        pngPath: qrPath,
      };
    } catch (error: any) {
      console.warn(
        'qrcode library no disponible, usando fallback Google Charts'
      );
      return this.generate(config);
    }
  }

  /**
   * Limpia QR codes viejos (>7 días)
   */
  cleanupOldQRCodes(daysOld: number = 7): number {
    const maxAge = daysOld * 24 * 60 * 60 * 1000;
    const now = Date.now();
    let deletedCount = 0;

    if (!fs.existsSync(this.qrOutputDir)) {
      return 0;
    }

    const files = fs.readdirSync(this.qrOutputDir);

    files.forEach((file) => {
      const filePath = path.join(this.qrOutputDir, file);
      const stats = fs.statSync(filePath);
      const fileAge = now - stats.mtimeMs;

      if (fileAge > maxAge) {
        try {
          fs.unlinkSync(filePath);
          deletedCount++;
          console.log(`Eliminado QR antiguo: ${file}`);
        } catch (error) {
          console.warn(`Error eliminando ${file}: ${error}`);
        }
      }
    });

    return deletedCount;
  }
}

export const qrGenerator = new QRGenerator();
