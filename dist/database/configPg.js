"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.query = void 0;
// Drill Set 1 — Connect & Configure (Postgres)¶
const express_1 = __importDefault(require("express"));
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
// ----- Drill 1: Load env and fail fast if missing -----
dotenv_1.default.config();
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
    console.error("Error: DATABASE_URL is not set in .env");
    process.exit(1); // Step 1: fail fast
}
// ----- Drill 2: Create a single Postgres pool -----
const pool = new pg_1.Pool({ connectionString: DATABASE_URL });
// ----- Drill 4: Log any pool errors -----
pool.on("error", (err) => {
    console.error("Unexpected error on idle client:", err); // Step 4
});
// ----- Drill 2 (continued): Export query helper -----
const query = (text, params) => pool.query(text, params); // Step 2: reusable function
exports.query = query;
// ----- Drill 5: Test initial connection on boot -----
(async () => {
    try {
        await (0, exports.query)("SELECT 1"); // Step 5: test query
        console.log("Database connection successful");
    }
    catch (err) {
        console.error("Database connection failed on startup:", err);
        process.exit(1); // Step 5: exit non-zero on failure
    }
})();
// ----- Express server setup -----
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// ----- Drill 3: Health check endpoint -----
app.get("/health/db", async (req, res) => {
    try {
        await (0, exports.query)("SELECT 1"); // Step 3: run simple query
        res.json({ db: "ok" });
        //     curl http://localhost:3000/health/db
        // {"db":"ok"}
    }
    catch (err) {
        console.error("DB health check failed:", err);
        res.status(500).json({ db: "error" });
    }
});
// Start server
app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
/*
Summary of drill parts:

- Pool creation: Creates a single Postgres connection pool to reuse DB connections (Step 2)
- pool.on("error", ...): Logs any unexpected errors on idle clients (Step 4)
- query helper: A reusable function to run SQL queries with optional parameters (Step 2)
- Initial connection test: Exits process with error if DB cannot connect on boot (Step 5)
- /health/db endpoint: Simple query returning { db: "ok" } to verify DB connectivity (Step 3)
*/
//# sourceMappingURL=configPg.js.map