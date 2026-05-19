const API_BASE_URL = "http://localhost:3000";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error en la solicitud");
  }

  return data;
}

export async function register(formData) {
  return request("/register", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export async function login(email, password) {
  return request("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function saveUserToStorage(usuario, token = "") {
  localStorage.setItem("usuario", JSON.stringify(usuario));

  if (token) {
    localStorage.setItem("token", token);
  }
}

export function getUserFromStorage() {
  const usuario = localStorage.getItem("usuario");
  return usuario ? JSON.parse(usuario) : null;
}

export function removeUserFromStorage() {
  localStorage.removeItem("usuario");
  localStorage.removeItem("token");
}

export function isUserAuthenticated() {
  return getUserFromStorage() !== null && getAuthToken() !== "";
}

export function getAuthToken() {
  return localStorage.getItem("token") || "";
}
