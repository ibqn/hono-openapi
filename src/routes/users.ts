import { Hono } from 'hono';
import type { components } from '../generated/api.ts';

type User = components['schemas']['User'];
type CreateUser = components['schemas']['CreateUser'];
type Error = components['schemas']['Error'];
type UserList = components['schemas']['UserList'];

const app = new Hono();

const db: User[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', createdAt: '2024-01-15T10:30:00Z' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', createdAt: '2024-02-20T14:45:00Z' },
];

app.get('/', (c) => {
  return c.json<UserList>({ users: db, total: db.length });
});

app.post('/', async (c) => {
  const body = await c.req.json<CreateUser>();

  if (!body.name || !body.email) {
    return c.json<Error>({ error: 'name and email are required', code: 'VALIDATION_ERROR' }, 400);
  }

  const user: User = {
    id: String(db.length + 1),
    name: body.name,
    email: body.email,
    createdAt: new Date().toISOString(),
  };

  db.push(user);
  return c.json<User>(user, 201);
});

app.get('/:id', (c) => {
  const user = db.find(u => u.id === c.req.param('id'));

  if (!user) {
    return c.json<Error>({ error: 'User not found', code: 'NOT_FOUND' }, 404);
  }

  return c.json<User>(user);
});

app.delete('/:id', (c) => {
  const index = db.findIndex(u => u.id === c.req.param('id'));

  if (index === -1) {
    return c.json<Error>({ error: 'User not found', code: 'NOT_FOUND' }, 404);
  }

  db.splice(index, 1);
  return c.body(null, 204);
});

export default app;
