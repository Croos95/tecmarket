import { loginUser, registerUser } from "../services/auth-service.js";

export async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    res.status(result.success ? 201 : 400).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    res.status(result.success ? 200 : 401).json(result);
  } catch (error) {
    next(error);
  }
}
