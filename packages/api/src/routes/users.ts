import type { OpenAPIHono } from "@hono/zod-openapi"
import { DrizzleQueryError } from "drizzle-orm"
import type { AppEnv } from "../container/index"
import { getApiUsersRoute, postApiUsersRoute, getApiUsersIdRoute, deleteApiUsersIdRoute } from "../generated/routes"

interface SqliteError extends Error {
  code: string
  message: string
}

function isSqliteConstraintError(error: unknown): error is SqliteError {
  return (
    error instanceof Error &&
    "code" in error &&
    typeof (error as SqliteError).code === "string" &&
    (error as SqliteError).code === "SQLITE_CONSTRAINT"
  )
}

export function registerUsersRoutes(app: OpenAPIHono<AppEnv>) {
  app.openapi(getApiUsersRoute, async (c) => {
    const repo = c.get("usersRepository")
    const users = await repo.findAll()
    return c.json({ users, total: users.length })
  })

  app.openapi(postApiUsersRoute, async (c) => {
    const repo = c.get("usersRepository")
    try {
      const user = await repo.create(c.req.valid("json"))
      return c.json(user, 201)
    } catch (error) {
      const actualError = error instanceof DrizzleQueryError ? error.cause : error

      if (
        isSqliteConstraintError(actualError) &&
        actualError.message?.includes("UNIQUE constraint failed: users.email")
      ) {
        return c.json({ error: "Email already exists", code: "DUPLICATE_EMAIL" }, 400)
      }
      throw error
    }
  })

  app.openapi(getApiUsersIdRoute, async (c) => {
    const repo = c.get("usersRepository")
    const user = await repo.findById(c.req.valid("param").id)

    if (!user) {
      return c.json({ error: "User not found", code: "NOT_FOUND" }, 404)
    }

    return c.json(user, 200)
  })

  app.openapi(deleteApiUsersIdRoute, async (c) => {
    const repo = c.get("usersRepository")
    const deleted = await repo.delete(c.req.valid("param").id)

    if (!deleted) {
      return c.json({ error: "User not found", code: "NOT_FOUND" }, 404)
    }

    return c.body(null, 204)
  })
}
