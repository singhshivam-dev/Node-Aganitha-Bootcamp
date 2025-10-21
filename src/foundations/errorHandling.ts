// Throw a synchronous error and catch it with try/catch.

function gracefulExit(){
    console.log("Exiting Gracefully...");
    process.exit(1);
    
}

try {
    throw new Error("synchronous error")
} catch (err) {
    console.error("Caught synchronous error: ", (err as Error).message);
    
}

// Handle a rejected promise with .catch.
Promise.reject("rejected Promise")
.catch(err => console.error("Handled Promise Rejection: ", err));

// Use process.on("uncaughtException") to log unexpected errors.
process.on("uncaughtException", (err)=> {
    console.error("Uncaught Exception: ", err.message);
    gracefulExit();
})

// Use process.on("unhandledRejection") to log promise issues
process.on("unhandledRejection", (reason)=> {
    console.error("Unhandled Rejection: ", reason);
    gracefulExit();
})

setTimeout(() => {
//   throw new Error("Unexpected error!");
//   Promise.reject("Unhandled promise!");
}, 500);
