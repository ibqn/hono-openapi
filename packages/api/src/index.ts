import { OpenAPIHono } from "@hono/zod-openapi";
import { Scalar } from "@scalar/hono-api-reference";
import { pinoLogger } from "hono-pino";
import { env } from "./env";
import { createContainer, type AppEnv } from "./container/index";
import { registerUsersRoutes } from "./routes/users";

const container = createContainer(env.DATABASE_URL);

const app = new OpenAPIHono<AppEnv>();

app.use("*", pinoLogger({ pino: container.logger }));

app.use("*", (c, next) => {
  c.set("db", container.db);
  c.set("logger", container.logger);
  c.set("usersRepository", container.usersRepository);
  return next();
});

registerUsersRoutes(app);

app.get("/health", (c) => c.json({ status: "ok" }));

app.doc("/openapi.json", {
  openapi: "3.1.0",
  info: { title: "User Management API", version: "1.0.0" },
});

app.get("/docs", Scalar({ spec: { url: "/openapi.json" } }));

Bun.serve({ port: env.PORT, fetch: app.fetch });

console.log(`Server:  http://localhost:${env.PORT}`);
console.log(`Docs:    http://localhost:${env.PORT}/docs`);
console.log(`Spec:    http://localhost:${env.PORT}/openapi.json`);
