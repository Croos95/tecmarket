import { getTokenFromHeader, verifyToken } from "../services/jwt-service.js";

export function authenticate(req, res, next) {
  try {
    const token = getTokenFromHeader(req.headers.authorization);
    req.authToken = token;
    req.user = verifyToken(token);
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || "No autorizado",
    });
  }
}
