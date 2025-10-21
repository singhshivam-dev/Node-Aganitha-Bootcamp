// Drill Set 7: Logging and Metrics¶

import express, { Request, Response, NextFunction } from "express";
// pnpm install pino uuid
// pnpm add -D pino-pretty

import pino from "pino";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(express.json());


// Add structured logging with pino.
const logger = pino({
  level: "info",
  transport: {
    target: "pino-pretty",
    options: { colorize: true },
  },
});

// Include request IDs in each log line.
app.use((req: Request, res: Response, next: NextFunction) => {
  req.headers["x-request-id"] = uuidv4(); // generate a unique ID for each request
  next();
});

// Export a simple /metrics endpoint with counters.
const routeCounters: Record<string, number> = {};

app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

// Count requests per route
// Measure latency and log it.
  const routeKey = req.path;
  routeCounters[routeKey] = (routeCounters[routeKey] || 0) + 1;

  res.on("finish", () => {
    const latency = Date.now() - start;
    logger.info({
      reqId: req.headers["x-request-id"],
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      latency,
    }, `Handled request`);
  });

  next();
});


app.get("/", (req, res) => {
  res.send("Logging & Metrics Drill");
});
// [17:57:03.896] INFO (8500): Handled request
//     reqId: "d5b1b341-03e4-45b2-9909-7015c364e15a"
//     method: "GET"
//     url: "/"
//     status: 200
//     latency: 45

// Example route
app.get("/hello", (req, res) => {
  res.json({ message: "Hello world" });
});
// [17:57:14.709] INFO (8500): Handled request
//     reqId: "f689482b-207c-4065-ac52-910e27869bb3"
//     method: "GET"
//     url: "/hello"
//     status: 200
//     latency: 2


app.get("/metrics", (req, res) => {
  res.json(routeCounters);
});
// {
// "/": 1,
// "/favicon.ico": 1,
// "/hello": 1,
// "/metrics": 1
// }
// log terminal
// [17:58:20.135] INFO (8500): Handled request
//     reqId: "61f09b22-cf97-4ece-b3e5-d0b78c00896d"
//     method: "GET"
//     url: "/metrics"
//     status: 200
//     latency: 9

const port = process.env.PORT || 3006;
app.listen(port, () => {
  logger.info(`Server running on port ${port}`);
});
