import { createDb, UsersRepository } from "@repo/db";
import { createLogger } from "../logger";

export function createContainer(databaseUrl: string) {
  const logger = createLogger();
  const db = createDb(databaseUrl);
  const usersRepository = new UsersRepository(
    db,
    logger.child({ module: "UsersRepository" }),
  );

  return {
    db,
    logger,
    usersRepository,
  };
}

export type Container = ReturnType<typeof createContainer>;

export type AppEnv = {
  Variables: Container;
};
