// Drill Set 2: Routing¶
// Group related routes with an Express Router.

import express, { Router } from "express";
const app = express();

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next(); // passes control to next function
});

app.use(express.json()); // middleware to parse JSON request bodies

// Add a route with a path parameter /users/:id.
const router = Router();

// Extract req.params.id and return it in JSON.
router.get("/:id", (req, res) => {
  res.json({ userId: req.params.id });
});

// Use req.body to accept JSON in a POST.
router.post("/", (req, res) => {
  res.json({ recieved: req.body });
});

// Mount the user router
app.use("/users", router);

// Add query parameter handling (/search?q=abc).
app.get("/search", (req, res) => {
  res.json({ q: (req.query as {q?:String}).q }); // res.json({ q: (req.query as any).q }); -- without typesafety
});

app.get("/", (req, res) => {
  res.send("Express Routing Dill");
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Server runnning on port: ${port}`);
});

// TESTED WITH POSTMAN
// Server runnning on port: 3001
// 2025-10-17T09:30:33.348Z GET /
// 2025-10-17T09:30:49.291Z GET /users/alpha
// 2025-10-17T09:35:46.023Z GET /users
// 2025-10-17T09:37:28.358Z POST /
// 2025-10-17T09:37:33.657Z GET /
// 2025-10-17T09:37:55.101Z GET /users/delta
// 2025-10-17T09:38:35.887Z POST /users
// 2025-10-17T09:39:31.421Z GET /search?q=hello
// 2025-10-17T09:39:40.506Z GET /search?q=hello%20World
// 2025-10-17T09:39:48.073Z GET /search?q=hello+World
// 2025-10-17T09:40:14.519Z GET /unknown
