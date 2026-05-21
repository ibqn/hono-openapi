import { createDb, UsersRepository } from '@repo/db';

export function createContainer(databaseUrl: string) {
  const db = createDb(databaseUrl);
  return {
    db,
    usersRepository: new UsersRepository(db),
  };
}

export type Container = ReturnType<typeof createContainer>;

export type AppEnv = {
  Variables: Container;
};
