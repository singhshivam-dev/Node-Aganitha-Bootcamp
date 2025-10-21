"use strict";
// Drill Set 1: Identity Basics¶
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
// pnpm add jsonwebtoken
// pnpm add -D @types/jsonwebtoken
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
const mockUser = {
    id: 1,
    username: "testuser",
    password: "password123", // plaintext for demo only
    role: "admin",
};
// Secret key for JWT
const JWT_SECRET = "mysecretkey"; // can be added in .env as variables
// Add a /login route that accepts username + password.
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (username === mockUser.username && password === mockUser.password) {
        // Generate token
        const token = jsonwebtoken_1.default.sign({ id: mockUser.id, username: mockUser.username, role: mockUser.role }, JWT_SECRET, { expiresIn: "1h" });
        // Return a mock user object if credentials are correct.
        // Send an auth token as part of the response.
        return res.json({
            message: "Login successful",
            user: { id: mockUser.id, username: mockUser.username, role: mockUser.role },
            token,
        });
    }
    else {
        // Return 401 if invalid credentials.
        return res.status(401).json({ error: "Invalid username or password" });
    }
});
// Test via curl with valid and invalid logins. (FOR CMD)
// VALID LOGIN 
// curl -X POST http://localhost:3010/login -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"password\":\"password123\"}"
// {"message":"Login successful","user":{"id":1,"username":"testuser","role":"admin"},"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJ0ZXN0dXNlciIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc2MDk2NjA1MiwiZXhwIjoxNzYwOTY5NjUyfQ.0V4rGb0j1Wu8OnoIhiEOnYEJ7fnz3JaK6OeTvCIfhQY"}
// INVALID LOGIN
// curl -X POST http://localhost:3010/login -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"password\":\"wrongpassword\"}"
// {"error":"Invalid username or password"}
app.get("/", (req, res) => res.send("Identity Drill"));
const port = process.env.PORT || 3010;
app.listen(port, () => console.log(`Server running on port ${port}`));
//# sourceMappingURL=identityBasics.js.map