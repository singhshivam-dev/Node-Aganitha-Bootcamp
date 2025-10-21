// Drill Set 8: Versioning and Docs¶

import express, { Request, Response } from "express";

const app = express();
app.use(express.json());


interface User {
  id: number;
  name: string;
}

let users: User[] = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
];

// Add /v1/users and /v2/users routes.
// V1 Router
const v1Router = express.Router();

v1Router.get("/users", (req: Request, res: Response) => {
  // v1 returns basic info
  res.json(users);
});
// GET http://localhost:3007/v1/users
// [
//   { "id": 1, "name": "Alice" },
//   { "id": 2, "name": "Bob" }
// ]


v1Router.post("/users", (req: Request, res: Response) => {
  const { name } = req.body;
  const newUser: User = { id: Date.now(), name };
  users.push(newUser);
  res.status(201).json(newUser);
});

// V2 Router
const v2Router = express.Router();

v2Router.get("/users", (req: Request, res: Response) => {
  // v2 returns extra metadata
  const usersWithMeta = users.map(u => ({ ...u, role: u.id % 2 === 0 ? "user" : "admin" }));
  res.json({ total: users.length, users: usersWithMeta });
});
// GET http://localhost:3007/v2/users
// {
//   "total": 2,
//   "users": [
//     { "id": 1, "name": "Alice", "role": "admin" },
//     { "id": 2, "name": "Bob", "role": "user" }
//   ]
// }


v2Router.post("/users", (req: Request, res: Response) => {
  const { name, role } = req.body;
  const newUser: User & { role?: string } = { id: Date.now(), name, role };
  users.push(newUser);
  res.status(201).json(newUser);
});
// POST http://localhost:3007/v2/users
// {
//     "id": 1760964181823,
//     "name": "Nothingness-2",
//     "role": "admin"
// }

// Mount different routers for versions.
app.use("/v1", v1Router);
app.use("/v2", v2Router);

// Add OpenAPI definition for /users.
// GET http://localhost:3007/openapi.json
// it'll give all data present below
const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "Users API",
    version: "1.0.0",
    description: "Example API with versioning and OpenAPI spec",
  },
  paths: {
    "/v1/users": {
      get: {
        summary: "Get all users (v1)",
        responses: { "200": { description: "List of users" } },
      },
      post: {
        summary: "Create a user (v1)",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", properties: { name: { type: "string" } } } } },
        },
        responses: { "201": { description: "Created user" }, "400": { description: "Validation error" } },
      },
    },
    "/v2/users": {
      get: {
        summary: "Get all users (v2)",
        responses: { "200": { description: "List of users with metadata" } },
      },
      post: {
        summary: "Create a user (v2)",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", properties: { name: { type: "string" }, role: { type: "string" } } } } },
        },
        responses: { "201": { description: "Created user" }, "400": { description: "Validation error" } },
      },
    },
  },
};

// Test endpoints with an API client (curl or HTTPie).
//Testing with CURL and POSTMAN
// curl http://localhost:3007/v1/users
// [{"id":1,"name":"Alice"},{"id":2,"name":"Bob"},{"id":1760964106164,"name":"Nothing"},{"id":1760964136051,"name":"Nothingness"},{"id":1760964181823,"name":"Nothingness-2","role":"admin"}]

// Serve the OpenAPI spec at /openapi.json.
app.get("/openapi.json", (req, res) => res.json(openApiSpec));

app.get("/", (req, res) => res.send("Versioning & Docs Drill"));

const port = process.env.PORT || 3007;
app.listen(port, () => console.log(`Server running on port ${port}`));
