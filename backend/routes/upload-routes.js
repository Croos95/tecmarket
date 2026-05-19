import { Router } from "express";
import { uploadFile } from "../controllers/upload-controller.js";

export const uploadRoutes = Router();

uploadRoutes.post("/", uploadFile);
