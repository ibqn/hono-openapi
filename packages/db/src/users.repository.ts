import { eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import type { Db } from './client';
import { users, type NewUser, type User } from './schema';

export class UsersRepository {
  constructor(private readonly db: Db) {}

  findAll(): User[] {
    return this.db.select().from(users).all();
  }

  findById(id: string): User | undefined {
    return this.db.select().from(users).where(eq(users.id, id)).get();
  }

  create(input: Omit<NewUser, 'id' | 'createdAt'>): User {
    const id = randomUUID();
    return this.db.insert(users).values({ id, ...input }).returning().get();
  }

  delete(id: string): User | undefined {
    return this.db.delete(users).where(eq(users.id, id)).returning().get();
  }
}
