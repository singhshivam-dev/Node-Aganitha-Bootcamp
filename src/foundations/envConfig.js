require('dotenv').config(); //better one

// import { configDotenv } from 'dotenv';
// not specified and it doesn't parse as CommonJS. Can cause Performance Overhead

// console.log("API_KEY:", process.env.API_KEY);
// API_KEY: undefined
// not printing due to encryption

// default fallback
const API_KEY = process.env.API_KEY || 'default_key';
const PORT = process.env.PORT || 8080;

console.log("API_KEY:", API_KEY);
console.log("PORT:", PORT);
// API_KEY: default_key
// PORT: 8080

function requireEnv(name) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Environment variable ${name} not defined`);
    }
    return value;
}

try {
    const API_KEY = requireEnv('API_KEY'); // if you give key here it'll show
    console.log("API_KEY:", API_KEY);
} catch (err) {
    console.error(err.message);
    process.exit(1);
}