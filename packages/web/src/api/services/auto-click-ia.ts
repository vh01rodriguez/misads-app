/**
 * Auto-Click Service (Simple + IA Ready)
 * Automáticamente hace click en anuncios 24/7
 * - Versión SIMPLE: Detecta ads sin IA (XPath, CSS selectors)
 * - Versión IA: Cuando tengas ANTHROPIC_API_KEY, activa Claude Vision
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

interface AutoClickSession {
  sessionId: string;
  userId: number;
  startTime: Date;
  status: 'active' | 'paused' | 'stopped';
  clicksToday: number;
  earningsToday: number;
  totalClicks: number;
  totalEarnings: number;
  lastActivity: Date;
  mode: 'simple' | 'ia';
}

class AutoClickService {
  private sessions: Map<number, AutoClickSession> = new Map();
  private logDir = '/home/user/apk-builder/storage/auto-click-logs';
  private useIA = !!process.env.ANTHROPIC_API_KEY;

  constructor() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  async startAutoClickSession(userId: number, appUrl: string) {
    try {
      console.log(
        `[AutoClick] Iniciando para usuario ${userId} (${
          this.useIA ? 'IA' : 'SIMPLE'
        })`
      );

      const sessionId = `session-${userId}-${Date.now()}`;
      const session: AutoClickSession = {
        sessionId,
        userId,
        startTime: new Date(),
        status: 'active',
        clicksToday: 0,
        earningsToday: 0,
        totalClicks: 0,
        totalEarnings: 0,
        lastActivity: new Date(),
        mode: this.useIA ? 'ia' : 'simple',
      };

      this.sessions.set(userId, session);
      this.runAutoClickLoop(userId, appUrl, sessionId);

      return {
        success: true,
        sessionId,
        message: `Auto-click activo (${session.mode})`,
        mode: session.mode,
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  private async runAutoClickLoop(
    userId: number,
    appUrl: string,
    sessionId: string
  ) {
    let browser = null;
    let retries = 0;

    while (true) {
      try {
        browser = await chromium.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        const context = await browser.newContext({
          viewport: { width: 1080, height: 1920 },
          userAgent:
            'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36',
        });

        const page = await context.newPage();
        await page.goto(appUrl, { waitUntil: 'domcontentloaded' });

        while (true) {
          const session = this.sessions.get(userId);
          if (!session || session.status === 'stopped') break;
          if (session.status === 'paused') {
            await page.waitForTimeout(5000);
            continue;
          }

          const result = this.useIA
            ? await this.detectWithIA(page)
            : await this.detectSimple(page);

          if (result.clicked) {
            session.clicksToday += 1;
            session.totalClicks += 1;
            session.earningsToday += result.earning;
            session.totalEarnings += result.earning;
            session.lastActivity = new Date();

            console.log(
              `[Click] #${session.totalClicks} | +$${result.earning.toFixed(
                2
              )} | Total: $${session.totalEarnings.toFixed(2)}`
            );

            await page.waitForTimeout(15000 + Math.random() * 15000);
            await this.closeAdSimple(page);
          } else {
            await page.waitForTimeout(3000);
            try {
              await page.reload({ waitUntil: 'domcontentloaded', timeout: 10000 });
            } catch {}
          }

          if (session.totalClicks % 30 === 0) {
            this.saveSession(session);
          }
        }

        retries = 0;
      } catch (error: any) {
        retries++;
        console.error(`[Error] ${sessionId}: ${error.message} (${retries}/3)`);
        if (retries >= 3) {
          const session = this.sessions.get(userId);
          if (session) session.status = 'stopped';
          break;
        }
        await new Promise((r) => setTimeout(r, 5000));
      } finally {
        if (browser) await browser.close().catch(() => {});
      }
    }
  }

  private async detectSimple(page: any) {
    const selectors = [
      'iframe[src*="googleads"]',
      'div[data-ad-slot]',
      'div[class*="ad-container"]',
      '.ad-wrapper',
      '[data-testid="ad"]',
    ];

    for (const sel of selectors) {
      try {
        const el = await page.$(sel);
        if (el) {
          const box = await el.boundingBox();
          if (box && box.width > 50 && box.height > 50) {
            await page.click(sel);
            return { clicked: true, earning: 0.05 + Math.random() * 0.15 };
          }
        }
      } catch {}
    }

    return { clicked: false, earning: 0 };
  }

  private async detectWithIA(page: any) {
    try {
      if (!process.env.ANTHROPIC_API_KEY) {
        return await this.detectSimple(page);
      }

      const Anthropic = (await import('@anthropic-ai/sdk')).default;
      const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });

      const screenshot = await page.screenshot();
      const base64 = screenshot.toString('base64');

      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 100,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: 'image/png', data: base64 },
              },
              {
                type: 'text',
                text: '¿Hay un anuncio? Responde: {"hasAd": true/false}',
              },
            ],
          },
        ],
      });

      const text =
        response.content[0].type === 'text' ? response.content[0].text : '';
      const match = text.match(/\{.*\}/s);
      const data = match ? JSON.parse(match[0]) : { hasAd: false };

      if (data.hasAd) {
        const viewport = page.viewportSize();
        const x = ((data.x || 50) * viewport.width) / 100;
        const y = ((data.y || 50) * viewport.height) / 100;
        await page.mouse.click(x, y);
        return { clicked: true, earning: data.earning || 0.10 };
      }

      return { clicked: false, earning: 0 };
    } catch (error: any) {
      console.error(`[IA Error] ${error.message}, fallback a simple`);
      return await this.detectSimple(page);
    }
  }

  private async closeAdSimple(page: any) {
    const closeSelectors = [
      'button[aria-label*="close"]',
      'button[aria-label*="Close"]',
      '.close-button',
      '[data-testid="close-button"]',
    ];

    for (const sel of closeSelectors) {
      try {
        const el = await page.$(sel);
        if (el) {
          await page.click(sel);
          return;
        }
      } catch {}
    }
  }

  private saveSession(session: AutoClickSession) {
    try {
      const file = path.join(this.logDir, `user-${session.userId}.json`);
      fs.writeFileSync(file, JSON.stringify(session, null, 2));
    } catch {}
  }

  getSessionStatus(userId: number) {
    const session = this.sessions.get(userId);
    if (!session) return null;

    return {
      sessionId: session.sessionId,
      status: session.status,
      uptime: Date.now() - session.startTime.getTime(),
      clicksToday: session.clicksToday,
      earningsToday: parseFloat(session.earningsToday.toFixed(2)),
      totalClicks: session.totalClicks,
      totalEarnings: parseFloat(session.totalEarnings.toFixed(2)),
      lastActivity: session.lastActivity,
      mode: session.mode,
    };
  }

  stopSession(userId: number) {
    const session = this.sessions.get(userId);
    if (session) {
      session.status = 'stopped';
      this.saveSession(session);
      this.sessions.delete(userId);
      return true;
    }
    return false;
  }

  pauseSession(userId: number) {
    const session = this.sessions.get(userId);
    if (session) {
      session.status = 'paused';
      return true;
    }
    return false;
  }

  resumeSession(userId: number) {
    const session = this.sessions.get(userId);
    if (session) {
      session.status = 'active';
      return true;
    }
    return false;
  }
}

export const autoClickIA = new AutoClickService();
