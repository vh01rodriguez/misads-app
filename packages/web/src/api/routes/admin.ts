import { Hono } from 'hono';
import { db } from '../database';
import { users, builds, auditLogs } from '../database/schema';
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

// Helper: Check if user is admin
async function isAdmin(userId: number): Promise<boolean> {
  const userList = await db.select().from(users).where(eq(users.id, userId));
  return userList.length > 0 && userList[0].role === 'admin';
}

// Get dashboard stats
app.get('/stats', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const adminCheck = await isAdmin(userId);
    if (!adminCheck) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    // Get stats
    const totalUsers = await db.select().from(users);
    const totalBuilds = await db.select().from(builds);
    const successfulBuilds = totalBuilds.filter((b) => b.status === 'success');
    const failedBuilds = totalBuilds.filter((b) => b.status === 'failed');
    const totalDownloads = totalBuilds.reduce((sum, b) => sum + (b.downloadCount || 0), 0);

    return c.json({
      stats: {
        totalUsers: totalUsers.length,
        totalBuilds: totalBuilds.length,
        successfulBuilds: successfulBuilds.length,
        failedBuilds: failedBuilds.length,
        totalDownloads,
        successRate: totalBuilds.length > 0 ? (successfulBuilds.length / totalBuilds.length * 100).toFixed(2) : 0,
      },
    }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// List all users
app.get('/users', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const adminCheck = await isAdmin(userId);
    if (!adminCheck) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    return c.json({ users: allUsers }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Disable/enable user
app.patch('/users/:userId/toggle', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const adminId = getUserIdFromToken(token);
    if (!adminId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const adminCheck = await isAdmin(adminId);
    if (!adminCheck) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const targetUserId = Number(c.req.param('userId'));
    const userList = await db.select().from(users).where(eq(users.id, targetUserId));
    if (userList.length === 0) {
      return c.json({ error: 'User not found' }, 404);
    }

    const user = userList[0];
    const newStatus = !user.isActive;

    await db
      .update(users)
      .set({ isActive: newStatus })
      .where(eq(users.id, targetUserId));

    // Log action
    const now = new Date();
    await db.insert(auditLogs).values({
      adminId,
      action: newStatus ? 'enable_user' : 'disable_user',
      targetId: targetUserId,
      targetType: 'user',
      createdAt: now,
    });

    return c.json({ message: `User ${newStatus ? 'enabled' : 'disabled'}` }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// List all builds
app.get('/builds', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const adminCheck = await isAdmin(userId);
    if (!adminCheck) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const allBuilds = await db.select().from(builds).orderBy(desc(builds.createdAt));
    return c.json({ builds: allBuilds }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Delete build
app.delete('/builds/:buildId', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const adminId = getUserIdFromToken(token);
    if (!adminId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const adminCheck = await isAdmin(adminId);
    if (!adminCheck) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const buildId = Number(c.req.param('buildId'));
    await db.delete(builds).where(eq(builds.id, buildId));

    // Log action
    const now = new Date();
    await db.insert(auditLogs).values({
      adminId,
      action: 'delete_build',
      targetId: buildId,
      targetType: 'build',
      createdAt: now,
    });

    return c.json({ message: 'Build deleted' }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Get audit logs
app.get('/logs', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const adminCheck = await isAdmin(userId);
    if (!adminCheck) {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const logs = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt));
    return c.json({ logs }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

export default app;
