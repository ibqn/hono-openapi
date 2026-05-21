import { eq } from "drizzle-orm";
import type { Logger } from "pino";
import type { Db } from "./client";
import { users, type NewUser, type User } from "./schema";

export class UsersRepository {
  constructor(
    private readonly db: Db,
    private readonly logger: Logger,
  ) {}

  async findAll(): Promise<User[]> {
    this.logger.debug("Finding all users");
    const result = await this.db.select().from(users).all();
    this.logger.info({ count: result.length }, "Found users");
    return result;
  }

  async findById(id: string): Promise<User | undefined> {
    this.logger.debug({ id }, "Finding user by id");
    const result = await this.db.select().from(users).where(eq(users.id, id)).get();
    if (result) {
      this.logger.info({ id }, "User found");
    } else {
      this.logger.warn({ id }, "User not found");
    }
    return result;
  }

  async create(input: Omit<NewUser, "id" | "createdAt">): Promise<User> {
    this.logger.debug({ input }, "Creating user");
    const result = await this.db.insert(users).values(input).returning().get();
    this.logger.info({ id: result.id }, "User created");
    return result;
  }

  async delete(id: string): Promise<User | undefined> {
    this.logger.debug({ id }, "Deleting user");
    const result = await this.db.delete(users).where(eq(users.id, id)).returning().get();
    if (result) {
      this.logger.info({ id }, "User deleted");
    } else {
      this.logger.warn({ id }, "User not found for deletion");
    }
    return result;
  }
}
