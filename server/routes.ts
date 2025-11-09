
// import type { Express } from "express";
// import { Router } from "express";
// import { createServer, type Server } from "http";
// import beatInspections from "./routes/beatInspections";
// import dailyChecklists from "./routes/dailyChecklists";
// export async function registerRoutes(app: Express): Promise<Server> {
//   const api = Router();

//   // Auth endpoints (mocked)
//   api.get("/auth/user", (_req, res) => {
//     res.json({ id: "mock-user-id", name: "Test User", role: "admin" });
//   });
  
//   api.post("/login", (_req, res) => {
//     res.json({ 
//       user: { 
//         id: "mock-user-id", 
//         name: "Test User", 
//         role: "admin" 
//       },
//       token: "mock-token"
//     });
//   });
  
//   api.post("/logout", (_req, res) => res.status(204).end());

//   // Dashboard endpoints (mocked)
//   api.get("/dashboard/stats", (_req, res) => {
//     res.json({ 
//       completed: 8,
//       pending: 5,
//       animals: 28,
//       alerts: 2,
//       checklistProgress: 65,
//       inspectionCompleted: 3,
//       inspectionRemaining: 9
//     });
//   });
  
//   api.get("/activities", (_req, res) => res.json([]));
//   api.get("/alerts", (_req, res) => res.json([]));
  
//   // Feature routes
//   api.use("/beat-inspections", beatInspections);
//   api.use("/daily-checklists", dailyChecklists);

//   // Mount all API routes
//   app.use("/api", api);
  
//   return createServer(app);
// }


import type { Express } from "express";
import { Router } from "express";
import { createServer, type Server } from "http";
import beatInspections from "./routes/beatInspections";
import dailyChecklists from "./routes/dailyChecklists";
export async function registerRoutes(app: Express): Promise<Server> {
const api = Router();

// Auth endpoints (mocked)
api.get("/auth/user", (_req, res) => {
res.json({ id: "mock-user-id", name: "Test User", role: "admin" });
});

api.post("/login", (_req, res) => {
res.json({
user: {
id: "mock-user-id",
name: "Test User",
role: "admin"
},
token: "mock-token"
});
});

api.post("/logout", (_req, res) => res.status(204).end());

// Dashboard endpoints (mocked)
api.get("/dashboard/stats", (_req, res) => {
res.json({
completed: 8,
pending: 5,
animals: 28,
alerts: 2,
checklistProgress: 65,
inspectionCompleted: 3,
inspectionRemaining: 9
});
});

api.get("/activities", (_req, res) => res.json([]));
api.get("/alerts", (_req, res) => res.json([]));

// Feature routes
api.use("/beat-inspections", beatInspections);
api.use("/daily-checklists", dailyChecklists);

// Mount all API routes
app.use("/api", api);

return createServer(app);
}