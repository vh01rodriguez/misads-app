/**
 * Auto-Click Routes
 * Endpoints para activar/controlar auto-click IA 24/7
 */

import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { autoClickIA } from '../services/auto-click-ia';
import { db } from '../database';
import { autoClickSessions } from '../database/schema';
import { eq } from 'drizzle-orm';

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

/**
 * POST /api/auto-click/start
 * Inicia auto-click IA 24/7
 */
app.post('/start', async (c) => {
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
    const { appUrl } = body;

    if (!appUrl) {
      return c.json({ error: 'appUrl requerido' }, 400);
    }

    console.log(`[AutoClick API] Iniciando para usuario ${userId}`);

    // Iniciar sesión IA
    const result = await autoClickIA.startAutoClickSession(userId, appUrl);

    if (!result.success) {
      return c.json({ error: result.error }, 500);
    }

    // Guardar sesión en BD
    const now = Math.floor(Date.now() / 1000);
    await db.insert(autoClickSessions).values({
      userId,
      sessionId: result.sessionId!,
      status: 'active',
      clicksCount: 0,
      earningsGenerated: 0,
      startedAt: now,
      updatedAt: now,
    });

    return c.json(
      {
        success: true,
        sessionId: result.sessionId,
        message: result.message,
        status: 'running',
        earning_rate: '$0.05-0.50 por anuncio',
        frequency: '24/7 automático',
      },
      202
    );
  } catch (error: any) {
    console.error('[AutoClick] Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /api/auto-click/status
 * Obtiene estado de auto-click
 */
app.get('/status', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const status = autoClickIA.getSessionStatus(userId);

    if (!status) {
      return c.json({
        status: 'inactive',
        message: 'Auto-click no está activo',
      });
    }

    return c.json({
      status: status.status,
      uptime: `${Math.floor(status.uptime / 1000 / 60)} minutos`,
      clicksToday: status.clicksToday,
      earningsToday: `$${status.earningsToday.toFixed(2)}`,
      totalClicks: status.totalClicks,
      totalEarnings: `$${status.totalEarnings.toFixed(2)}`,
      avgPerClick: `$${(status.totalEarnings / Math.max(status.totalClicks, 1)).toFixed(3)}`,
      lastActivity: status.lastActivity,
      nextWithdrawal: 'En 7 días (automático)',
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /api/auto-click/stop
 * Detiene auto-click
 */
app.post('/stop', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const stopped = autoClickIA.stopSession(userId);

    if (!stopped) {
      return c.json({ error: 'Sesión no encontrada' }, 404);
    }

    // Actualizar BD
    await db
      .update(autoClickSessions)
      .set({
        status: 'stopped',
        updatedAt: Math.floor(Date.now() / 1000),
      })
      .where(eq(autoClickSessions.userId, userId));

    return c.json({
      success: true,
      message: 'Auto-click detenido',
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /api/auto-click/pause
 * Pausa auto-click
 */
app.post('/pause', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const paused = autoClickIA.pauseSession(userId);

    if (!paused) {
      return c.json({ error: 'Sesión no encontrada' }, 404);
    }

    await db
      .update(autoClickSessions)
      .set({
        status: 'paused',
        updatedAt: Math.floor(Date.now() / 1000),
      })
      .where(eq(autoClickSessions.userId, userId));

    return c.json({
      success: true,
      message: 'Auto-click pausado',
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /api/auto-click/resume
 * Reanuda auto-click
 */
app.post('/resume', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const resumed = autoClickIA.resumeSession(userId);

    if (!resumed) {
      return c.json({ error: 'Sesión no encontrada' }, 404);
    }

    await db
      .update(autoClickSessions)
      .set({
        status: 'active',
        updatedAt: Math.floor(Date.now() / 1000),
      })
      .where(eq(autoClickSessions.userId, userId));

    return c.json({
      success: true,
      message: 'Auto-click reanudado',
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /api/auto-click/history
 * Obtiene historial de auto-click
 */
app.get('/history', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const sessions = await db
      .select()
      .from(autoClickSessions)
      .where(eq(autoClickSessions.userId, userId));

    return c.json({
      sessions: sessions.map((s) => ({
        sessionId: s.sessionId,
        status: s.status,
        clicks: s.clicksCount,
        earnings: `$${(s.earningsGenerated / 100).toFixed(2)}`,
        startedAt: new Date(s.startedAt * 1000).toISOString(),
      })),
      totalEarnings: sessions.reduce((sum, s) => sum + s.earningsGenerated, 0) / 100,
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

export default app;
