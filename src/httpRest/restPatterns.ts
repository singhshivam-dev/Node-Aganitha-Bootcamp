import express from 'express';
import { z, ZodType } from 'zod';
// pnpm install zod

const app = express();
app.use(express.json());

interface User226 {
  id: number;
  name: string;
  role: string;
}

let users226: User226[] = [
  { id: 1, name: "Alice", role: "admin" },
  { id: 2, name: "Bob", role: "user" },
  { id: 3, name: "Charlie", role: "user" },
  { id: 4, name: "David", role: "admin" },
];

// Zod Schema for User226 creation and updation
const createUserSchema226: ZodType<Omit<User226, "id">> = z.object({
  name: z.string().min(1, "Name is required"),
  role: z.string().min(1, "Role is required"),
});


// GET /users with filtering and pagination
// Implement filtering (?role=admin).
app.get("/users", (req, res) => {
  let result = [...users226];

  const { role, page, limit } = req.query as {
    role?: string;
    page?: string;
    limit?: string;
  };

  if (role) {
    result = result.filter((user) => user.role === role);
  }

  // Implement pagination (?page=1&limit=10).
  // GET http://localhost:3004/users?page=1&limit=2
  const pageNum = parseInt(page || "1", 10);
  const limitNum = parseInt(limit || "10", 10);
  const start = (pageNum - 1) * limitNum;
  const end = start + limitNum;

  const paginated = result.slice(start, end);

  res.json({
    page: pageNum,
    limit: limitNum,
    total: result.length,
    users: paginated,
  });
});
// http://localhost:3004/users?role=admin
// {   "page": 1,
//     "limit": 10,
//     "total": 2,
//     "users": [    {
//             "id": 1,
//             "name": "Alice",
//             "role": "admin"
//         },   {
//             "id": 4,
//             "name": "David",
//             "role": "admin" }]};
// page and limit decide how much data to show at once — common in APIs for performance reasons.


// POST /users
app.post("/users", (req, res) => {
  const parseResult = createUserSchema226.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ errors: parseResult.error.issues });
  }

  const newUser: User226 = { id: Date.now(), ...parseResult.data };
  users226.push(newUser);
  res.status(201).json(newUser); // 201 Created, POST http://localhost:3004/users?role=user
});
// {  "id": 1760961152696,
//     "name": "Doughnut",
//     "role": "users"      }

// GET /users/:id
app.get("/users/:id", (req, res) => {
  const user = users226.find((u) => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
}); // http://localhost:3004/users/1760961152696

// PUT /users/:id
app.put("/users/:id", (req, res) => {
  const userIndex = users226.findIndex((u) => u.id === parseInt(req.params.id));
  if (userIndex === -1) return res.status(404).json({ error: "User not found" });

  const parseResult = createUserSchema226.safeParse(req.body);
  if (!parseResult.success)
    return res.status(400).json({ errors: parseResult.error.issues });

  users226[userIndex] = { id: users226[userIndex].id, ...parseResult.data };
  res.json(users226[userIndex]);
});
// {            "id": 1760960923529,
//             "name": "Asphalt",
//             "role": "user"       }

// DELETE /users/:id
app.delete("/users/:id", (req, res) => {
  const userIndex = users226.findIndex((u) => u.id === parseInt(req.params.id));
  if (userIndex === -1) return res.status(404).json({ error: "User not found" });

  users226.splice(userIndex, 1);
  res.status(204).send(); // DELETE http://localhost:3004/users/1760961152696 // 204 No Content
});

app.get("/", (req, res) => {
  res.send("REST Patterns Drill");
});

const port = process.env.PORT || 3004;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
