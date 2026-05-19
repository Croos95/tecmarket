import { getTokenFromHeader, verifyToken } from "../services/jwt-service.js";

export function authenticate(req, res, next) {
  try {
    req.user = verifyToken(getTokenFromHeader(req.headers.authorization));
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || "No autorizado",
    });
  }
}
