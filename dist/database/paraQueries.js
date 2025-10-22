"use strict";
// Drill Set 2 — Parameterized Queries¶
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserByEmail = getUserByEmail;
exports.listUsers = listUsers;
exports.searchUsers = searchUsers;
const configPg_1 = require("./configPg"); // or your single file if combined
// Log query duration; warn if >100ms.
async function runQuery(sql, params = []) {
    const start = Date.now();
    const res = await (0, configPg_1.query)(sql, params);
    const duration = Date.now() - start;
    if (duration > 100) {
        console.warn(`Slow query (${duration}ms): ${sql}`);
    }
    else {
        console.log(`Query executed in ${duration}ms`);
    }
    return res;
}
// Create table users(id serial primary key, email text unique not null, created_at timestamptz default now()).
// CREATE TABLE users (
//   id SERIAL PRIMARY KEY,
//   email TEXT UNIQUE NOT NULL,
//   created_at TIMESTAMPTZ DEFAULT NOW()
// );
// Implement getUserByEmail(email) using $1 parameter bindings (no string concat).
async function getUserByEmail(email) {
    if (!email)
        throw new Error("Email is required");
    const res = await runQuery("SELECT * FROM users WHERE email = $1", [email] // Parameter binding avoids SQL injection
    );
    return res.rows[0] || null;
}
// Add listUsers({ limit, offset }) with defaults and input guards.
async function listUsers({ limit = 10, offset = 0, } = {}) {
    // Guards
    if (limit < 1)
        limit = 10;
    if (offset < 0)
        offset = 0;
    const res = await runQuery("SELECT * FROM users ORDER BY id LIMIT $1 OFFSET $2", [limit, offset]);
    return res.rows;
}
// Implement searchUsers(q) using ILIKE '%' || $1 || '%', guard q length ≥ 2.
async function searchUsers(q) {
    if (!q || q.length < 2) {
        throw new Error("Search query must be at least 2 characters");
    }
    const res = await runQuery("SELECT * FROM users WHERE email ILIKE '%' || $1 || '%'", [q]);
    return res.rows;
}
//# sourceMappingURL=paraQueries.js.map