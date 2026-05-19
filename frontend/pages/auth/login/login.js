import { login, saveUserToStorage } from "../../../js/api/authService.js";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".form");
  const emailInput = document.querySelector("#email");
  const passwordInput = document.querySelector("#password");
  const eyeBtn = document.querySelector(".eye-btn");
  const registerLink = document.querySelector(".register-area a");
  const formMessage = document.querySelector(".form-message");
  const submitBtn = form?.querySelector('button[type="submit"]');
  const submitLabel = submitBtn?.querySelector(".btn-label");
  const submitIcon = submitBtn?.querySelector(".material-symbols-outlined");

  const setMessage = (message, type = "error") => {
    if (!formMessage) return;
    formMessage.textContent = message;
    formMessage.className = `form-message is-visible is-${type}`;
  };

  const clearMessage = () => {
    if (!formMessage) return;
    formMessage.textContent = "";
    formMessage.className = "form-message";
  };

  const setLoading = (isLoading) => {
    if (!submitBtn || !submitLabel || !submitIcon) return;
    submitBtn.disabled = isLoading;
    submitLabel.textContent = isLoading ? "Iniciando sesion..." : "Iniciar sesion";
    submitIcon.textContent = isLoading ? "progress_activity" : "login";
  };

  const validateForm = (email, password) => {
    if (!email || !password) {
      return "Completa tu correo y contrasena para continuar.";
    }

    if (!email.includes("@")) {
      return "Escribe un correo valido.";
    }

    return "";
  };

  if (eyeBtn && passwordInput) {
    eyeBtn.addEventListener("click", () => {
      const isHidden = passwordInput.type === "password";
      passwordInput.type = isHidden ? "text" : "password";
      eyeBtn.setAttribute("aria-label", isHidden ? "Ocultar contrasena" : "Mostrar contrasena");
      eyeBtn.querySelector("span").textContent = isHidden ? "visibility_off" : "visibility";
    });
  }

  if (registerLink) {
    registerLink.addEventListener("click", (event) => {
      event.preventDefault();
      window.location.href = "../register/register.html";
    });
  }

  [emailInput, passwordInput].forEach((input) => {
    input?.addEventListener("input", clearMessage);
  });

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearMessage();

      const email = emailInput.value.trim();
      const password = passwordInput.value;
      const validationMessage = validateForm(email, password);

      if (validationMessage) {
        setMessage(validationMessage);
        return;
      }

      try {
        setLoading(true);
        const response = await login(email, password);

        if (response.success) {
          saveUserToStorage(response.usuario, response.token);
          setMessage(`Bienvenido, ${response.usuario.nombre}. Redirigiendo...`, "success");
          window.location.href = "../../layout/layout.html";
          return;
        }

        setMessage(response.message || "No pudimos iniciar sesion con esos datos.");
      } catch (error) {
        console.error("Error en login:", error);
        setMessage(error.message || "Ocurrio un error al iniciar sesion.");
      } finally {
        setLoading(false);
      }
    });
  }
});
