import http from "http";

const server = http.createServer((req, res)=>{
    res.end("Hello Node");
})

server.listen(8989, ()=>{
    console.log("Server live on Port 8989");
    
})

// node dist/foundations/signalsLifecycle.js
// Server live on Port 8989
// ^C

function shutdown(signal: String){
    console.log(`\nReceived ${signal}, Closing server...`);
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
}

// Add a handler for SIGINT that logs a message.
// SIGINT (Signal Interrupt): SIGINT is an interrupt signal sent to a process,
// when you press Ctrl+C on a terminal, meant to interrupt its current action
process.on("SIGINT", ()=> shutdown("SIGINT"));

// Add a handler for SIGTERM.
// SIGTERM (Signal Termination): A signal sent by another process or the system to request that a process terminate.
// It is the default signal sent by the (kill) command. 
process.on("SIGTERM", () => shutdown("SIGTERM"));

// send SIGTERM to self after 5 seconds
setTimeout(() => {
  console.log("\nSending SIGTERM to self for testing...");
  process.kill(process.pid, "SIGTERM");
}, 5000);

// Write a script that logs “goodbye” before terminating.
process.on("exit", () => {
  console.log("Goodbye...");
});

// for running ts directly
// pnpm install --save-dev ts-node typescript
// pnpm dlx ts-node src/foundations/signalsLifecycle.ts
