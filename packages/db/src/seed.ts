import { randomUUID } from 'node:crypto';
import { createDb } from './client';
import { env } from './env';
import { users } from './schema';

const db = createDb(env.DATABASE_URL);

await db.insert(users).values([
  { id: randomUUID(), name: 'Alice Johnson', email: 'alice@example.com', createdAt: '2024-01-15T10:30:00Z' },
  { id: randomUUID(), name: 'Bob Smith', email: 'bob@example.com', createdAt: '2024-02-20T14:45:00Z' },
]).onConflictDoNothing();

console.log('Seeded users table');
