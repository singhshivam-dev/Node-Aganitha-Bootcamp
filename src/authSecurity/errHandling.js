"use strict";
// Drill Set 7: Error Handling¶
// Test brute-force attempt with many wrong passwords.
// Confirm logs capture suspicious activity.
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
// pnpm add express morgan jsonwebtoken
// pnpm add -D @types/jsonwebtoken @types/morgan
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const morgan_1 = __importDefault(require("morgan"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
// Morgan for basic request logging
app.use((0, morgan_1.default)("tiny"));
const mockUser = { id: 1, username: "testuser", password: "password123" };
const SECRET = "supersecret";
// Return consistent error format for auth failures.
function errorResponse(res, status, title, detail) {
    return res.status(status).json({
        type: "about:blank",
        title,
        status,
        detail,
    });
}
const failedAttempts = {};
// POST /login — handle login + brute force tracking
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const ip = req.ip || "unknown";
    if (!username || !password) {
        return errorResponse(res, 400, "Bad Request", "Username and password are required");
    }
    // POST http://localhost:3012/login
    //     {
    //     "message": "Login successful",
    //     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJ0ZXN0dXNlciIsImlhdCI6MTc2MDk4NTQzOSwiZXhwIjoxNzYwOTg5MDM5fQ.NUTPXvLVKXl9b6moIUqcXwRHgh5NsgMmyWySjjVUUR4"
    // }
    // IN CONSOLE
    // POST /login 200 208 - 26.349 ms
    // POST http://localhost:3012/login, WRONG PASSWORD
    // {
    //     "type": "about:blank",
    //     "title": "Unauthorized",
    //     "status": 401,
    //     "detail": "Invalid credentials"
    // }
    // Failed login from ::1. Count: 1, CONSOLE
    // Log failed attempts with IP address.
    failedAttempts[ip] = failedAttempts[ip] ? failedAttempts[ip] + 1 : 0;
    if (username !== mockUser.username || password !== mockUser.password) {
        failedAttempts[ip]++;
        console.warn(`Failed login from ${ip}. Count: ${failedAttempts[ip]}`);
        return errorResponse(res, 401, "Unauthorized", "Invalid credentials");
    }
    // Reset count after successful login
    failedAttempts[ip] = 0;
    const token = jsonwebtoken_1.default.sign({ id: mockUser.id, username: mockUser.username }, SECRET, { expiresIn: "1h" });
    res.json({ message: "Login successful", token });
});
// Protected route
app.get("/profile", (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return errorResponse(res, 401, "Unauthorized", "Missing or invalid token");
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, SECRET);
        res.json({ message: "Access granted", user: decoded });
    }
    catch (err) {
        console.warn(`Token verification failed: ${err}`);
        return errorResponse(res, 401, "Unauthorized", "Invalid or expired token");
    }
});
app.use((err, req, res, next) => {
    console.error(`Internal Server Error at ${req.path}:`, err.message);
    return errorResponse(res, 500, "Internal Server Error", "Something went wrong.");
});
const port = process.env.PORT || 3012;
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
// Logging (morgan + console.warn)
// Logs each failed attempt with IP and count.
// You can spot repeated login failures easily
// helmet – Adds secure HTTP headers to protect from common web attacks.
// cors – Controls which domains can send requests (here only http://localhost:3000).
// express-rate-limit – Limits how many requests (like logins) an IP can make per minute.
// express.json({ limit: "1mb" }) – Prevents oversized JSON payloads (DoS protection).
// morgan – Logs every incoming HTTP request (method, status, response time).
// logger.error(...) – Records failed attempts and server errors for security monitoring.
// req.ip – Captures the client’s IP address for tracking suspicious behavior.
// Error middleware – Central place where all errors are formatted + logged safely.
//# sourceMappingURL=errHandling.js.map