import { register, saveUserToStorage } from "../../../js/api/authService.js";

const INSTITUTIONAL_DOMAIN = "@ittepic.edu.mx";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".register-form");
  const nameInput = document.querySelector("#name");
  const emailInput = document.querySelector("#email");
  const controlNumberInput = document.querySelector("#control-number");
  const passwordInput = document.querySelector("#password");
  const eyeBtn = document.querySelector(".eye-btn");
  const termsCheckbox = document.querySelector(".terms input[type='checkbox']");
  const loginLink = document.querySelector(".login-link a");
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
    submitLabel.textContent = isLoading ? "Creando cuenta..." : "Crear cuenta";
    submitIcon.textContent = isLoading ? "progress_activity" : "arrow_forward";
  };

  const validateForm = ({ nombre, email, password, acceptsTerms }) => {
    if (!nombre || !email || !password) {
      return "Completa nombre, correo y contrasena para crear tu cuenta.";
    }

    if (!email.toLowerCase().endsWith(INSTITUTIONAL_DOMAIN)) {
      return `Usa un correo institucional con dominio ${INSTITUTIONAL_DOMAIN}.`;
    }

    if (password.length < 6) {
      return "La contrasena debe tener al menos 6 caracteres.";
    }

    if (!acceptsTerms) {
      return "Acepta los terminos y condiciones para continuar.";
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

  if (loginLink) {
    loginLink.addEventListener("click", (event) => {
      event.preventDefault();
      window.location.href = "../login/login.html";
    });
  }

  [nameInput, emailInput, passwordInput, termsCheckbox].forEach((input) => {
    input?.addEventListener("input", clearMessage);
    input?.addEventListener("change", clearMessage);
  });

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearMessage();

      const nombre = nameInput.value.trim();
      const email = emailInput.value.trim();
      const numeroControl = controlNumberInput.value.trim();
      const password = passwordInput.value;
      const acceptsTerms = termsCheckbox.checked;
      const validationMessage = validateForm({ nombre, email, password, acceptsTerms });

      if (validationMessage) {
        setMessage(validationMessage);
        return;
      }

      try {
        setLoading(true);
        const response = await register({
          nombre,
          email,
          numeroControl: numeroControl || null,
          password,
        });

        if (response.success) {
          saveUserToStorage(response.usuario, response.token);
          setMessage(`Cuenta creada para ${response.usuario.nombre}. Redirigiendo...`, "success");
          window.location.href = "../../layout/layout.html";
          return;
        }

        setMessage(response.message || "No pudimos crear tu cuenta.");
      } catch (error) {
        console.error("Error en registro:", error);
        setMessage(error.message || "Ocurrio un error al crear la cuenta.");
      } finally {
        setLoading(false);
      }
    });
  }
});
