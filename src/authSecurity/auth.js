"use strict";
// Drill Set 4: Authorization¶
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
const JWT_SECRET = "mysecretkey";
// Extend JWT payload with role: "admin".
const users = [
    { id: 1, username: "adminuser", password: "admin123", role: "admin" },
    { id: 2, username: "normaluser", password: "user123", role: "user" },
];
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const user = users.find((u) => u.username === username && u.password === password);
    if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "5m" });
    res.json({ message: "Login successful", token });
});
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (err) {
        return res.status(401).json({ error: "Invalid or expired token", details: err.message });
    }
};
const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: "Unauthorized - no user context" });
        }
        // Return 403 for unauthorized access.
        if (req.user.role !== role) {
            return res.status(403).json({ error: "Forbidden - insufficient role" });
        }
        next();
    };
};
app.get("/", (req, res) => res.send("Welcome to Role-Based Authorization Drill!"));
// Allow user role to access only /profile.
app.get("/profile", authMiddleware, (req, res) => {
    res.json({
        message: "User profile route (accessible to all authenticated users)",
        user: req.user,
    });
});
// Protect an /admin route with role-based check.
// Add middleware requireRole("admin").
app.get("/admin", authMiddleware, requireRole("admin"), (req, res) => {
    res.json({
        message: "Admin-only dashboard",
        user: req.user,
    });
});
app.use((err, req, res, next) => {
    console.error("Global Error:", err);
    res.status(500).json({ error: "Server Error" });
});
const port = process.env.PORT || 3013;
app.listen(port, () => console.log(`Server running on port ${port}`));
//# sourceMappingURL=auth.js.map