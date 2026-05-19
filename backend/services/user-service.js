import axios from "axios";
import { env } from "../config/env.js";
import { getAuthorizationHeader } from "./jwt-service.js";
import { requestService } from "./service-client.js";

const userApi = axios.create({
  baseURL: env.userServiceUrl,
  timeout: 8000,
});

function normalizeUser(user) {
  if (!user) return null;

  return {
    ...user,
    id: user.id || user._id,
  };
}

export async function getUsers(authToken = "") {
  const response = await requestService(
    () => userApi.get("/users", { headers: getAuthorizationHeader(authToken) }),
    "No se pudo comunicar con el microservicio de usuarios"
  );
  return response.data.data.map(normalizeUser);
}

export async function getUserById(id, authToken = "") {
  const response = await requestService(
    () => userApi.get(`/users/${id}`, { headers: getAuthorizationHeader(authToken) }),
    "No se pudo consultar el usuario"
  );
  return normalizeUser(response.data.data);
}
