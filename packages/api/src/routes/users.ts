import type { OpenAPIHono } from '@hono/zod-openapi';
import type { AppEnv } from '../container/index';
import {
  getApiUsersRoute,
  postApiUsersRoute,
  getApiUsersIdRoute,
  deleteApiUsersIdRoute,
} from '../generated/routes';

export function registerUsersRoutes(app: OpenAPIHono<AppEnv>) {
  app.openapi(getApiUsersRoute, (c) => {
    const repo = c.get('usersRepository');
    const users = repo.findAll();
    return c.json({ users, total: users.length });
  });

  app.openapi(postApiUsersRoute, (c) => {
    const repo = c.get('usersRepository');
    const user = repo.create(c.req.valid('json'));
    return c.json(user, 201);
  });

  app.openapi(getApiUsersIdRoute, (c) => {
    const repo = c.get('usersRepository');
    const user = repo.findById(c.req.valid('param').id);

    if (!user) {
      return c.json({ error: 'User not found', code: 'NOT_FOUND' }, 404);
    }

    return c.json(user, 200);
  });

  app.openapi(deleteApiUsersIdRoute, (c) => {
    const repo = c.get('usersRepository');
    const deleted = repo.delete(c.req.valid('param').id);

    if (!deleted) {
      return c.json({ error: 'User not found', code: 'NOT_FOUND' }, 404);
    }

    return c.body(null, 204);
  });
}
