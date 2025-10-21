"use strict";
// Drill Set 6: Security Middleware¶
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
// pnpm add helmet cors express-rate-limit
// pnpm add -D @types/cors
const app = (0, express_1.default)();
// Disable x-powered-by header in Express.
app.disable("x-powered-by");
// Add Helmet - sets secure HTTP headers automatically
// Add helmet and confirm headers in responses.
app.use((0, helmet_1.default)());
// Add CORS middleware, allow only http://localhost:3000.
// only allow frontend at localhost:3000
app.use((0, cors_1.default)({
    origin: "http://localhost:3000", // Only allow this origin
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));
// Add request size limit (express.json({ limit: "1mb" })).
app.use(express_1.default.json({ limit: "1mb" }));
// Add express-rate-limit to limit login attempts.
const loginLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000, // 1 minute
    max: 5, // max 5 requests per minute per IP
    message: { error: "Too many login attempts, please try again later." },
});
// POST http://localhost:3011/login (more than 5 times within a minute)
// {
//     "error": "Too many login attempts, please try again later."
// }
// Example login route (protected by rate limiter)
app.post("/login", loginLimiter, (req, res) => {
    res.json({ message: "Login attempt accepted (mock)" });
});
app.get("/", (req, res) => {
    res.send("Security Middleware Drill Working!");
});
// GET http://localhost:3011/
// “Headers” in the response, means its secure
// content-security-policy
// x-dns-prefetch-control
// x-frame-options
// x-content-type-options
const port = process.env.PORT || 3011;
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
// app.disable("x-powered-by")
// Removes the X-Powered-By: Express header so attackers can’t easily detect Express.
// helmet()
// Adds security headers like CSP, XSS-Protection, HSTS, etc.
// CORS (Cross-Origin Resource Sharing)
// cors({ origin: "http://localhost:3000" })
// Restricts which frontend can access your backend (protects against unwanted domains).
// Rate Limiting
// express-rate-limit
// Prevents brute-force or spam login attempts (e.g., max 5/minute).
// Request Size Limit	express.json({ limit: "1mb" })	
// Stops users from sending excessively large request bodies that could crash the server.
//# sourceMappingURL=secMiddleware.js.map