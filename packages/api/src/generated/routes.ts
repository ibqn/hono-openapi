import { createRoute, z } from '@hono/zod-openapi'

const UserSchema = z
  .object({
    id: z.string().openapi({ example: '1' }),
    name: z.string().openapi({ example: 'John Doe' }),
    email: z.email().openapi({ example: 'john@example.com' }),
    createdAt: z.iso.datetime().openapi({ example: '2024-01-01T00:00:00Z' }),
  })
  .openapi({ required: ['id', 'name', 'email', 'createdAt'] })
  .openapi('User')

const CreateUserSchema = z
  .object({
    name: z.string().min(1).openapi({ example: 'John Doe' }),
    email: z.email().openapi({ example: 'john@example.com' }),
  })
  .openapi({ required: ['name', 'email'] })
  .openapi('CreateUser')

const UserListSchema = z
  .object({ users: z.array(UserSchema), total: z.int().openapi({ example: 2 }) })
  .openapi({ required: ['users', 'total'] })
  .openapi('UserList')

const ErrorSchema = z
  .object({
    error: z.string().openapi({ example: 'User not found' }),
    code: z.string().openapi({ example: 'NOT_FOUND' }),
  })
  .openapi({ required: ['error', 'code'] })
  .openapi('Error')

export const getApiUsersRoute = createRoute({
  method: 'get',
  path: '/api/users',
  tags: ['Users'],
  summary: 'List all users',
  operationId: 'listUsers',
  responses: {
    200: {
      description: 'List of users',
      content: { 'application/json': { schema: UserListSchema } },
    },
  },
})

export const postApiUsersRoute = createRoute({
  method: 'post',
  path: '/api/users',
  tags: ['Users'],
  summary: 'Create a new user',
  operationId: 'createUser',
  request: {
    body: { content: { 'application/json': { schema: CreateUserSchema } }, required: true },
  },
  responses: {
    201: { description: 'User created', content: { 'application/json': { schema: UserSchema } } },
    400: {
      description: 'Invalid input or email already exists',
      content: {
        'application/json': {
          schema: ErrorSchema,
          examples: {
            duplicate_email: { value: { error: 'Email already exists', code: 'DUPLICATE_EMAIL' } },
            invalid_input: { value: { error: 'Invalid input', code: 'VALIDATION_ERROR' } },
          },
        },
      },
    },
  },
})

export const getApiUsersIdRoute = createRoute({
  method: 'get',
  path: '/api/users/{id}',
  tags: ['Users'],
  summary: 'Get user by ID',
  operationId: 'getUser',
  request: {
    params: z.object({
      id: z
        .string()
        .openapi({ param: { name: 'id', in: 'path', required: true, schema: { type: 'string' } } }),
    }),
  },
  responses: {
    200: { description: 'User details', content: { 'application/json': { schema: UserSchema } } },
    404: {
      description: 'User not found',
      content: { 'application/json': { schema: ErrorSchema } },
    },
  },
})

export const deleteApiUsersIdRoute = createRoute({
  method: 'delete',
  path: '/api/users/{id}',
  tags: ['Users'],
  summary: 'Delete a user',
  operationId: 'deleteUser',
  request: {
    params: z.object({
      id: z
        .string()
        .openapi({ param: { name: 'id', in: 'path', required: true, schema: { type: 'string' } } }),
    }),
  },
  responses: {
    204: { description: 'User deleted' },
    404: {
      description: 'User not found',
      content: { 'application/json': { schema: ErrorSchema } },
    },
  },
})
