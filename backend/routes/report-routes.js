import { Router } from "express";
import { createReport } from "../controllers/report-controller.js";

export const reportRoutes = Router();

reportRoutes.post("/", createReport);
