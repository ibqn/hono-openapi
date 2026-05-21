import { eq } from "drizzle-orm";
import type { Db } from "./client";
import { users, type NewUser, type User } from "./schema";

export class UsersRepository {
  constructor(private readonly db: Db) {}

  async findAll(): Promise<User[]> {
    return this.db.select().from(users).all();
  }

  async findById(id: string): Promise<User | undefined> {
    return this.db.select().from(users).where(eq(users.id, id)).get();
  }

  async create(input: Omit<NewUser, "id" | "createdAt">): Promise<User> {
    return this.db.insert(users).values(input).returning().get();
  }

  async delete(id: string): Promise<User | undefined> {
    return this.db.delete(users).where(eq(users.id, id)).returning().get();
  }
}
