// Drill Set 6: Error Responses¶
import express, { Request, Response, NextFunction } from "express";
import { z, ZodType } from "zod";

const app = express();
app.use(express.json());


// Define a function to return errors in RFC 7807 format.
// Uses problemDetail() to return JSON with type, title, status, detail, instance
// { "type":"about:blank","title":"User Not Found","status":404,"detail":"No user with id 999","instance":"/users/999" }
function problemDetail(
  status: number,
  title: string,
  detail?: string,
  instance?: string
) {
  return {
    type: "about:blank", // error type
    title,
    status,
    detail,
    instance,
  };
}

// Dummy data
interface User {
  id: number;
  name: string;
}

let users: User[] = [
  { id: 1, name: "Alice" },
  { id: 2, name: "Bob" },
];

const createUserSchema: ZodType<Omit<User, "id">> = z.object({
  name: z.string().min(1, "Name is required"),
});


// POST /users
app.post("/users", (req, res, next) => {
  const result = createUserSchema.safeParse(req.body);
  if (!result.success) {
// Return 400 for ((validation errors)) with problem details.
// Zod checks input, errors go through next() to error middleware
// POST /users with empty name
    return next({
      status: 400,
      title: "Validation Error",
      detail: result.error.issues.map((i) => i.message).join(", "),
      instance: req.originalUrl,
    });
  }

  const newUser: User = { id: Date.now(), ...result.data };
  users.push(newUser);
  res.status(201).json(newUser);
});
// POST http://localhost:3005/users, body: {}
// {   "type": "about:blank",
//     "title": "Validation Error",
//     "status": 400,
//     "detail": "Invalid input: expected string, received undefined",
//     "instance": "/users"     }


// GET /users/:id
app.get("/users/:id", (req, res, next) => {
  const user = users.find((u) => u.id === parseInt(req.params.id));
  if (!user) {
// Return 404 for missing resources with problem details.
// GET /users/:id for missing user calls next({status:404,...}), USER NOT FOUND!!!
    return next({
      status: 404,
      title: "User Not Found",
      detail: `No user with id ${req.params.id}`,
      instance: req.originalUrl,
    });
  }
  res.json(user);
});
// GET http://localhost:3005/users/53
// {
//     "type": "about:blank",
//     "title": "User Not Found",
//     "status": 404,
//     "detail": "No user with id 53",
//     "instance": "/users/53"
// }

// GET /error-demo
// Return 500 for unhandled exceptions.
// Any thrown error not caught triggers error middleware
app.get("/error-demo", () => {
  throw new Error("Unexpected server error!");
});

// Ensure all errors go through the error middleware.
app.use(
  (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("Error caught:", err);

    const status = err.status || 500;
    const title = err.title || "Internal Server Error";
    const detail = err.detail || err.message || "An unexpected error occurred";

    res.status(status).json(problemDetail(status, title, detail, req.originalUrl));
  }
);
// GET http://localhost:3005/error-demo
// {
//     "type": "about:blank",
//     "title": "Internal Server Error",
//     "status": 500,
//     "detail": "Unexpected server error!",
//     "instance": "/error-demo"
// }


app.get("/", (req, res) => res.send("Error Responses Drill"));

const port = process.env.PORT || 3005;
app.listen(port, () => console.log(`Server running on port ${port}`));
