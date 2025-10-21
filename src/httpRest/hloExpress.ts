// pnpm add express
// pnpm add -D @types/express

import express from 'express';
import dotenv from 'dotenv';
dotenv.config({ path: '.env'});

const app = express();

// Add a middleware that logs method and URL.
app.use((req, res, next)=>{
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
    next(); // passes control to next function
})

// Create an Express app that responds to / with “Hello World.”
app.get('/', (req, res)=>{
    res.send(`Hello World`)
})

// Add a /ping route returning JSON { ok: true }.
app.get('/ping', (req, res)=>{
    res.json({ok: true});   // http://localhost:2020/ping, it'll be shown here
})

// Return 404 JSON for unknown routes.
app.use((req, res)=>{
    res.status(404).json({error: 'Not Found'})  // http://localhost:2020/av, we'll be shown unknown routes
})

// Use app.listen with port from process.env.PORT.
const port = process.env.PORT_EXPRESS || 8989;
app.listen(port, ()=>{
    console.log(`Server listening on port ${port}`);  
})