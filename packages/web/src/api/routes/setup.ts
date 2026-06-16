import { Hono } from 'hono';
import { db } from '../database';
import { users } from '../database/schema';
import { eq } from 'drizzle-orm';

const app = new Hono();

// ONLY FOR DEVELOPMENT - Make user admin
app.post('/make-admin/:email', async (c) => {
  const email = c.req.param('email');
  
  try {
    const result = await db.update(users)
      .set({ role: 'admin' })
      .where(eq(users.email, email));
    
    return c.json({ message: `User ${email} is now admin` });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

export default app;
