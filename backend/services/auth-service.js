import axios from "axios";
import { env } from "../config/env.js";
import { requestService } from "./service-client.js";

const userApi = axios.create({
  baseURL: env.userServiceUrl,
  timeout: 8000,
});

export async function registerUser(userData) {
  const response = await requestService(
    () => userApi.post("/register", userData),
    "No se pudo registrar el usuario"
  );
  return response.data;
}

export async function loginUser(credentials) {
  const response = await requestService(
    () => userApi.post("/login", credentials),
    "No se pudo iniciar sesion"
  );
  return response.data;
}
