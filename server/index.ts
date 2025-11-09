
import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import cors from "cors";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import dailyChecklistsRoutes from "./routes/dailyChecklists";

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET || "zoo-management-secret-key-dev",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

// API request logging
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined;

  if (path.startsWith("/api") && req.method !== "GET") {
    console.log(`REQUEST ${req.method} ${path} BODY:`, req.body);
  }

  const originalResJson = res.json.bind(res) as typeof res.json;
  res.json = ((bodyJson: any) => {
    capturedJsonResponse = bodyJson;
    return originalResJson(bodyJson);
  }) as typeof res.json;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        try {
          logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
        } catch {}
      }
      if (logLine.length > 80) logLine = logLine.slice(0, 79) + "…";
      log(logLine);
    }
  });

  next();
});

// Feature routes
app.use("/api/daily-checklists", dailyChecklistsRoutes);
console.log("✅ Mounted daily checklists routes at /api/daily-checklists");

// Stub endpoints the dashboard calls
app.get("/api/dashboard/stats", (_req, res) => {
  res.json({
    completed: 0,
    pending: 0,
    animals: 0,
    alerts: 0,
    checklistProgress: 0,
    inspectionCompleted: 0,
    inspectionRemaining: 0,
  });
});
app.get("/api/activities", (_req, res) => res.json([]));
app.get("/api/alerts", (_req, res) => res.json([]));

(async () => {
  // Compose additional routes and get the HTTP server
  const server = await registerRoutes(app);

  // Error handler after routes
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    console.error("Server error:", err);
    res.status(status).json({ message });
  });

  // Vite middleware in dev
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Start server
  const port = parseInt(process.env.PORT || "5002", 10);
  server.listen(port, () => {
    log(`✅ Server running on port ${port}`);
  });
})();