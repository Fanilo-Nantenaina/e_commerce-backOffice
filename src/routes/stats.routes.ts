
// src/routes/stats.routes.ts
import { Router } from "express";
import { requireUser } from "../middleware/requires.js";
import { getDashboardStatsHandler } from "../controller/stats.controller.js";

const router = Router();

router.get("/dashboard", requireUser, getDashboardStatsHandler);

export default router;

