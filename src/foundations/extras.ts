// Running Node with --watch already

// Time execution
console.time("loopTimer");
for (let i = 0; i < 1000000; i++) {}
console.timeEnd("loopTimer"); // e.g., loopTimer: 4ms

//  Measure memory usage
const mem = process.memoryUsage();
console.log("Memory usage (bytes):", mem);

// Resolve module paths
// CommonJS
console.log("Path of http module:", require.resolve("http"));

// ES Modules (if using "type": "module" in package.json)
// import.meta.resolve("http").then(console.log);

// Print Node version
console.log("Node version:", process.version);