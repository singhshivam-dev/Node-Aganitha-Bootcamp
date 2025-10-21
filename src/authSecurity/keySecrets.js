"use strict";
// Drill Set 8: Keys and Secrets¶
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
// pnpm add dotenv
// Store secrets outside source control.
// Load JWT secret from .env.
dotenv_1.default.config(); // Load .env
const app = (0, express_1.default)();
app.use(express_1.default.json());
const SECRET = process.env.JWT_SECRET; // Non-null assertion
// Login route
app.post("/login", (req, res) => {
    const { username } = req.body;
    const token = jsonwebtoken_1.default.sign({ username }, SECRET, { expiresIn: "1h" });
    res.json({ token });
});
// POST http://localhost:3013/login
// {
//   "username": "testuser",
//   "password": "password143"
// }
// {
//     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6InRlc3R1c2VyIiwiaWF0IjoxNzYwOTg2MTk0LCJleHAiOjE3NjA5ODk3OTR9.BE7TQ0_IfodR-FaU5cqcZax7zBl7DOFUoh_rMiSoK88"
// }
// Protected route
app.get("/profile", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader)
        return res.status(401).json({ error: "Missing token" });
    // Rotate to a new secret and re-issue tokens.
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, SECRET);
        res.json({ user: decoded });
    }
    catch {
        // Demonstrate failure when using old secret.
        res.status(401).json({ error: "Invalid or expired token" });
    }
});
// GET http://localhost:3013/profile
// {
//     "user": {
//         "username": "testuser",
//         "iat": 1760986194,
//         "exp": 1760989794
//     }
// }
const port = 3013;
app.listen(port, () => console.log(`Server running on port ${port}`));
// After changing JWT_SECRET in .env and restarting server
// {
//     "error": "Invalid or expired token"
// }
// Secret rotation	Change the JWT secret periodically to invalidate old tokens.
// Old token failure	Tokens signed with the old secret should fail after rotation.
// Document rotation steps in README.md.
// Login → get token
// Access /profile → works 
// Rotate secret → restart server
// Use old token → fails 401 
// Login again → new token works 
//# sourceMappingURL=keySecrets.js.map