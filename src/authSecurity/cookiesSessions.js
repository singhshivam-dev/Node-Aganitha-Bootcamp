"use strict";
// Drill Set 5: Cookies & Sessions (Optional)¶
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// pnpm add cookie-parser jsonwebtoken
// pnpm add -D @types/cookie-parser @types/jsonwebtoken
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
const JWT_SECRET = "supersecretkey";
const COOKIE_NAME = "authToken";
const users = [
    { id: 1, username: "admin", password: "admin123", role: "admin" },
    { id: 2, username: "user", password: "user123", role: "user" },
];
// POST http://localhost:3014/login
// {
//     "message": "Logged in successfully via cookie"
// }
// LOGIN — issue JWT as HttpOnly cookie
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const user = users.find((u) => u.username === username && u.password === password);
    if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "10m" });
    // Store JWT in an HttpOnly cookie.
    // Send token as HttpOnly cookie (not accessible by JS)
    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "strict", // helps prevent CSRF
        secure: false, // set true in production (HTTPS)
        maxAge: 10 * 60 * 1000, // 10 minutes
    });
    res.json({ message: "Logged in successfully via cookie" });
});
// Read cookie on each request.
const authMiddleware = (req, res, next) => {
    const token = req.cookies[COOKIE_NAME];
    if (!token)
        return res.status(401).json({ error: "Missing auth cookie" });
    // GET http://localhost:3014/profile
    //If accessed without login or after logout
    // {
    //     "error": "Missing auth cookie"
    // }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (err) {
        res.status(401).json({ error: "Invalid or expired cookie token", details: err.message });
    }
};
app.get("/profile", authMiddleware, (req, res) => {
    res.json({
        message: "Profile accessed via cookie authentication",
        user: req.user,
    });
});
// GET http://localhost:3014/profile
// {
//     "message": "Profile accessed via cookie authentication",
//     "user": {
//         "id": 1,
//         "username": "admin",
//         "role": "admin",
//         "iat": 1760982883,
//         "exp": 1760983483
//     }
// }
// Invalidate cookie on logout.
app.post("/logout", (req, res) => {
    res.clearCookie(COOKIE_NAME);
    res.json({ message: "Logged out, cookie cleared" });
});
// POST http://localhost:3014/logout
// {
//     "message": "Logged out, cookie cleared"
// }
app.get("/", (req, res) => res.send("Cookie & Session Drill"));
const port = process.env.PORT || 3014;
app.listen(port, () => console.log(`Server running on port ${port}`));
// Compare cookie-based vs header-based auth.
// Cookies vs Header
// Instead of sending token in Authorization header, 
// it’s stored automatically in browser cookie, handled by browser.
// Discuss CSRF implications.
// CSRF (Cross-Site Request Forgery) Discussion
// When using cookies, browsers automatically attach them to requests — 
// even if the request comes from a malicious website.
// To mitigate this:
// Always use SameSite: "strict" or "lax" cookies.
// Prefer JWT in headers for APIs consumed by SPAs or mobile apps.
// Or, use CSRF tokens (e.g., csurf package) if you must use cookies.
//# sourceMappingURL=cookiesSessions.js.map