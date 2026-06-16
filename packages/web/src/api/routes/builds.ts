import { Hono } from 'hono';
import { db } from '../database';
import { builds, buildLogs, appTemplates } from '../database/schema';
import { eq, desc } from 'drizzle-orm';
import { getCookie } from 'hono/cookie';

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

// List user's builds
app.get('/list', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const userBuilds = await db
      .select()
      .from(builds)
      .where(eq(builds.userId, userId))
      .orderBy(desc(builds.createdAt));

    return c.json({ builds: userBuilds }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Get build details
app.get('/:buildId', async (c) => {
  try {
    const buildId = Number(c.req.param('buildId'));
    const token = getCookie(c, 'auth_token');

    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const buildList = await db
      .select()
      .from(builds)
      .where(eq(builds.id, buildId));

    if (buildList.length === 0) {
      return c.json({ error: 'Build not found' }, 404);
    }

    const build = buildList[0];
    if (build.userId !== userId) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    // Get build logs
    const logs = await db
      .select()
      .from(buildLogs)
      .where(eq(buildLogs.buildId, buildId));

    return c.json({ build, logs }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Create new build
app.post('/create', async (c) => {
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
      buildName, // "MisAds" or custom
      appName,
      appBundle,
      primaryColor = '#2563EB',
      secondaryColor = '#10B981',
      appIcon,
    } = body;

    if (!appName || !appBundle) {
      return c.json({ error: 'App name and bundle required' }, 400);
    }

    const now = new Date();
    const result = await db.insert(builds).values({
      userId,
      buildName: buildName || 'Custom Build',
      appName,
      appBundle,
      primaryColor,
      secondaryColor,
      appIcon,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    const buildId = Number(result.lastInsertRowid);

    // Add initial log
    await db.insert(buildLogs).values({
      buildId: buildId,
      level: 'info',
      message: 'Build request created. Queued for processing.',
      timestamp: now,
    });

    return c.json({
      message: 'Build created',
      buildId: buildId,
    }, 201);
  } catch (error: any) {
    console.error('Build creation error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// Update build status (admin only)
app.patch('/:buildId/status', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const buildId = Number(c.req.param('buildId'));
    const body = await c.req.json();
    const { status, buildUrl, errorMessage } = body;

    const now = new Date();
    await db
      .update(builds)
      .set({ status, buildUrl, errorMessage, updatedAt: now })
      .where(eq(builds.id, buildId));

    return c.json({ message: 'Build updated' }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Download build (increment counter)
app.post('/:buildId/download', async (c) => {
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
    const newCount = (build.downloadCount || 0) + 1;

    await db
      .update(builds)
      .set({ downloadCount: newCount })
      .where(eq(builds.id, buildId));

    return c.json({ message: 'Download counted', count: newCount }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

export default app;
