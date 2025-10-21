// Drill Set 3: Middleware Basics¶

import express, { NextFunction, Request, Response } from 'express';
const app = express();

app.use(express.json());

// Add middleware that times requests and logs duration.
app.use((req, res, next)=>{
    const start = Date.now();
    res.on('finish', ()=>{
        const timeTaken = Date.now() - start
        console.log(`Request to ${req.originalUrl} took ${timeTaken}ms`);
    })
    next();
})

// Add middleware that rejects requests without a header.
const requiresHeader = (req: Request, res: Response, next: NextFunction)=>{
    if(!req.headers['x-api-key']){
        return res.status(400).json({error: 'Missing x-api-key header'})
    }   // http://localhost:3002/protected, error message, 404 bad request
next();
}

// Apply middleware to only one route.
app.get('/protected', requiresHeader, (req: Request, res: Response) => {
res.json({ message: 'You have access' });
// {"message": "You have access"}, if we add given key and add a value in header inside postman
});
// Visiting http://localhost:3001/protected in the browser will always fail
// because you cannot set custom headers in the URL bar.


// Add a global error-handling middleware.
app.use((err: Error, req: Request, res: Response, next: NextFunction)=>{
    console.error('Global Error: ', err);
    res.status(500).json({error: 'Server Error'})
})

// to trigger error manually, it'll give (500: Internal Server Error)
app.get('/error', (req, res, next) => {
    throw new Error('Test error');
});


// Demonstrate order of middleware execution.
app.get('/check', (req, res, next)=>{
    console.log('First middleware for /check');
    next();
}, (req, res)=>{
    console.log('Second handler for /check');
    res.json({message: 'Middleware execution checking'})
})
// http://localhost:3002/check, on postman
// First middleware for /check
// Second handler for /check
// Request to /check took 25ms


// Root route
app.get('/', (req, res) => {
res.send('Middleware Drill');
});

const port = process.env.PORT || 3002
app.listen(port, () => {
console.log(`Server running on port ${port}`);
});