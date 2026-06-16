// Utility script - NOT exposed as API route, just for seeding
import { db } from '../database';
import { users } from '../database/schema';
import { eq } from 'drizzle-orm';

export async function makeUserAdmin(email: string) {
  await db.update(users).set({ role: 'admin' }).where(eq(users.email, email));
  console.log(`✅ User ${email} is now admin`);
}

// Call this manually if needed
if (import.meta.main) {
  await makeUserAdmin('admin@apkbuilder.com');
}
