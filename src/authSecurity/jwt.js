"use strict";
// Drill Set 2: JWTs¶
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
// Install jsonwebtoken.
// pnpm add jsonwebtoken
// pnpm add -D @types/jsonwebtoken
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
const mockUser = {
    id: 1,
    username: "testuser",
    role: "admin",
};
// Secret key for JWT
const JWT_SECRET = "mysecretkey";
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (username === mockUser.username && password === "password123") {
        // Sign a JWT with user id as payload, { id: user.id } and expiration
        const token = jsonwebtoken_1.default.sign({ id: mockUser.id, username: mockUser.username }, JWT_SECRET, 
        // Add expiration (exp) claim.
        { expiresIn: "30s" } // expires in 30 seconds for testing
        );
        return res.json({ message: "Login successful", token });
    }
    else {
        return res.status(401).json({ error: "Invalid credentials" });
    }
});
// POST http://localhost:3011/login
// Body (JSON):
// {
//   "username": "testuser",
//   "password": "password123"
// }
// {
//     "message": "Login successful",
//     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJ0ZXN0dXNlciIsImlhdCI6MTc2MDk3MjY2NywiZXhwIjoxNzYwOTcyNjk3fQ.D_sYA_tiCqT0X7Z1slNgbmjlz-Obc1h-Ia4uLfEDlEs"
// }
// Verify the JWT in another route.
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: "Missing Authorization header" });
    }
    const token = authHeader.split(" ")[1]; // Bearer <token>
    jsonwebtoken_1.default.verify(token, JWT_SECRET, (err, payload) => {
        if (err) {
            // Try expired/invalid tokens and see errors.
            return res
                .status(401)
                .json({ error: "Invalid or expired token", details: err.message });
        }
        // attach payload to request for use in route
        req.user = payload;
        next();
    });
};
// Protected route
app.get("/profile", authenticateJWT, (req, res) => {
    const user = req.user;
    res.json({ message: "Protected profile data", user });
});
// After adding bearer token in authorization header
// GET http://localhost:3011/profile
// {
//     "message": "Protected profile data",
//     "user": {
//         "id": 1,
//         "username": "testuser",
//         "iat": 1760972868,
//         "exp": 1760972898
//     }
// }
// After 30 sec 
// {
//     "error": "Missing Authorization header"
// }
app.get("/", (req, res) => res.send("JWT Drill"));
const port = process.env.PORT || 3011;
app.listen(port, () => console.log(`Server running on port ${port}`));
//# sourceMappingURL=jwt.js.map