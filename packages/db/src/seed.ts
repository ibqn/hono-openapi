import { createDb } from "./client";
import { env } from "./env";
import { users } from "./schema";

const db = createDb(env.DATABASE_URL);

await db
  .insert(users)
  .values([
    { name: "Alice Johnson", email: "alice@example.com" },
    { name: "Bob Smith", email: "bob@example.com" },
  ])
  .onConflictDoNothing();

console.log("Seeded users table");
