import crypto from "crypto";
import { env } from "../config/env.js";

function base64UrlEncode(value) {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signContent(content) {
  return crypto.createHmac("sha256", env.jwtSecret).update(content).digest("base64url");
}

export function signToken(payload) {
  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  const now = Math.floor(Date.now() / 1000);
  const tokenPayload = {
    ...payload,
    iat: now,
    exp: now + env.jwtExpiresInSeconds,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(tokenPayload));
  const content = `${encodedHeader}.${encodedPayload}`;
  const signature = signContent(content);

  return `${content}.${signature}`;
}

export function verifyToken(token) {
  if (!token) {
    throw new Error("Token no proporcionado");
  }

  const [encodedHeader, encodedPayload, signature] = token.split(".");

  if (!encodedHeader || !encodedPayload || !signature) {
    throw new Error("Token invalido");
  }

  const content = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = signContent(content);

  if (signature.length !== expectedSignature.length) {
    throw new Error("Firma del token invalida");
  }

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    throw new Error("Firma del token invalida");
  }

  const payload = JSON.parse(base64UrlDecode(encodedPayload));

  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Token expirado");
  }

  return payload;
}

export function getTokenFromHeader(authorizationHeader = "") {
  const [scheme, token] = authorizationHeader.split(" ");
  return scheme === "Bearer" ? token : "";
}
