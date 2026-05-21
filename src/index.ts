import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { Scalar } from "@scalar/hono-api-reference";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import users from "./routes/users";

const app = new Hono();

app.route("/api/users", users);

app.get("/health", (c) => c.json({ status: "ok" }));

// Serve the raw OpenAPI spec
const spec = readFileSync(resolve("./openapi.yaml"), "utf-8");
app.get("/openapi.yaml", (c) => {
  c.header("Content-Type", "text/yaml");
  return c.body(spec);
});

// Interactive docs driven by the spec file
app.get(
  "/docs",
  Scalar({
    spec: { url: "/openapi.yaml" },
    theme: "purple",
    layout: "modern",
  }),
);

const port = 8000;

serve({ fetch: app.fetch, port }, () => {
  console.log(`Server:  http://localhost:${port}`);
  console.log(`Docs:    http://localhost:${port}/docs`);
  console.log(`Spec:    http://localhost:${port}/openapi.yaml`);
});
