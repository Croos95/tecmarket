import { Router } from "express";
import { listUsers, login, register, showUser } from "../controllers/user-controller.js";
import { authenticate } from "../middleware/auth.js";

export const userRoutes = Router();

userRoutes.get("/users", authenticate, listUsers);
userRoutes.get("/users/:id", authenticate, showUser);
userRoutes.post("/register", register);
userRoutes.post("/login", login);
