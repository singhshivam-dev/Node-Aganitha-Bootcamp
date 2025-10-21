"use strict";
// Drill Set 3: Auth Middleware¶
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
const JWT_SECRET = "mysecretkey";
const mockUser = {
    id: 1,
    username: "testuser",
    role: "admin",
};
// /login route - issues JWT
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (username === mockUser.username && password === "password123") {
        const token = jsonwebtoken_1.default.sign({ id: mockUser.id, username: mockUser.username }, JWT_SECRET, { expiresIn: "1m" } // expires in 1 minute
        );
        return res.json({ message: "Login successful", token });
    }
    return res.status(401).json({ error: "Invalid credentials" });
});
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        // Attach decoded JWT to req.user.
        req.user = decoded;
        next();
    }
    catch (err) {
        // Return 401 if missing or invalid token.
        return res.status(401).json({ error: "Invalid or expired token", details: err.message });
    }
};
// GET http://localhost:3012/profile
// With valid token in Authorization header:
// {
//     "message": "Protected profile route",
//     "user": {
//         "id": 1,
//         "username": "testuser",
//         "iat": 1760981291,
//         "exp": 1760981351
//     }
// }
// EXpired Token
// {
//     "error": "Invalid or expired token",
//     "details": "jwt expired"
// }
// Add tests for protected/unprotected routes.
// Protected route
// Protect a /profile route with the middleware.
app.get("/profile", authMiddleware, (req, res) => {
    res.json({
        message: "Protected profile route",
        user: req.user,
    });
});
// Unprotected route
app.get("/", (req, res) => {
    res.send("Welcome to Auth Middleware Drill");
});
const port = process.env.PORT || 3012;
app.listen(port, () => console.log(`Server running on port ${port}`));
//# sourceMappingURL=authMiddleware.js.map