import { Hono } from 'hono';
import { setCookie, getCookie, deleteCookie } from 'hono/cookie';
import { db } from '../database';
import { users } from '../database/schema';
import { eq } from 'drizzle-orm';
import { hash, compare } from 'bcryptjs';

const app = new Hono();

// Helper: Hash password
async function hashPassword(password: string) {
  return await hash(password, 10);
}

// Helper: Compare password
async function comparePassword(password: string, hashedPassword: string) {
  return await compare(password, hashedPassword);
}

// Helper: Generate session token (simple JWT-like)
function generateToken(userId: number, email: string) {
  const payload = `${userId}:${email}:${Date.now()}`;
  return Buffer.from(payload).toString('base64');
}

// Register
app.post('/register', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password required' }, 400);
    }

    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      return c.json({ error: 'User already exists' }, 409);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const now = new Date();
    const result = await db.insert(users).values({
      email,
      password: hashedPassword,
      name: name || email.split('@')[0],
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });

    const token = generateToken(Number(result.lastInsertRowid), email);
    setCookie(c, 'auth_token', token, { httpOnly: true, maxAge: 86400 * 7, sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' });

    return c.json({
      message: 'User created',
      user: { email, name, role: 'user' },
      token,
    }, 201);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Login
app.post('/login', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;

    if (!email || !password) {
      return c.json({ error: 'Email and password required' }, 400);
    }

    const userList = await db.select().from(users).where(eq(users.email, email));
    if (userList.length === 0) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    const user = userList[0];
    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    const token = generateToken(user.id, user.email);
    setCookie(c, 'auth_token', token, { httpOnly: true, maxAge: 86400 * 7, sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' });

    return c.json({
      message: 'Logged in',
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      token,
    }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Logout
app.post('/logout', (c) => {
  deleteCookie(c, 'auth_token', { path: '/', sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' });
  return c.json({ message: 'Logged out' }, 200);
});

// Get current user
app.get('/me', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    // Decode token (simple base64)
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId] = decoded.split(':');

    const userList = await db.select().from(users).where(eq(users.id, Number(userId)));
    if (userList.length === 0) {
      return c.json({ error: 'User not found' }, 404);
    }

    const user = userList[0];
    return c.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    }, 200);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

export default app;
