// Drill Set 4: Validation¶

// Install Zod
// pnpm install zod
import {z, ZodSchema, ZodType} from 'zod';   // Deprecated, but still working, better to replace  with {zodType}
import express, { NextFunction, Request, Response } from 'express'
const app = express();
app.use(express.json());

// Create a reusable validator middleware.
const validate = <T>(
  schema: ZodSchema<T>,
  property: 'body' | 'query' | 'params' = 'body'
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[property]);
    if (!result.success) {
      return res.status(400).json({ errors: result.error.issues });
    }
    (req as any).validated = (req as any).validated || {};
    (req as any).validated[property] = result.data;
    next();
  };
};


// Zod Schema for POST /users.
const createUserSchema = z.object({
    name: z.string().min(1, 'Name is required'), // min(1) for non empty string
    age: z.number().int().positive('Age must be a positive number')
})

// Show how type inference from Zod helps in TypeScript.
type createUserInp = z.infer<typeof createUserSchema>;

//  validate req.body for POST /users.
app.post('/users', validate(createUserSchema), (req, res)=> {
    const user: createUserInp = req.body;
    res.json({message: 'User Created', user})
})
// http://localhost:3003/users
// {
//     "message": "User Created",
//     "user": {
//         "name": "Alice",
//         "age": 25
//     }
// }

// if wrong data
// {
//     "errors": {
//         "name": "ZodError",
//         "message": "[\n  {\n    \"origin\": \"string\",\n    \"code\": \"too_small\",\n    \"minimum\": 1,\n    \"inclusive\": true,\n    \"path\": [\n      \"name\"\n    ],\n    \"message\": \"Name is required\"\n  }\n]"
//     }
// }


// Validate query parameters with Zod.
const searchQuerySchema = z.object({
  q: z.string().min(1, 'Query is required'),
});

type SearchQuery = z.infer<typeof searchQuerySchema>;

app.get(
  '/search',
  validate(searchQuerySchema, 'query'),
  (req: Request, res: Response) => {
    // Use validated data instead of req.query
    const query: z.infer<typeof searchQuerySchema> = (req as any).validated.query;
    res.json({ query: query.q });
  }
);
// {"query": "hello"}
// http://localhost:3003/search?q=hello

app.get('/', (req, res) => {
res.send('Zod Validation Drill');
});

const port = process.env.PORT || 3003;
app.listen(port, () => {
console.log(`Server running on port ${port}`);
});