// =========================================================
// cabecera.js — Icono de acceso de la esquina superior derecha.
// Sin sesión: icono de usuario → login.html
// Con sesión: iniciales del usuario → perfil.html
// Añade este script (type="module") a cualquier página de la web.
// =========================================================
import { auth, onAuthStateChanged, avisarSiFaltaConfig } from "./firebase.js";

avisarSiFaltaConfig();

const enlace = document.querySelector(".user-access");

function iniciales(nombre = "") {
  return nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

if (enlace) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      enlace.href = "perfil.html";
      enlace.classList.add("is-logged");
      enlace.setAttribute("aria-label", `Mi cuenta (${user.displayName || user.email})`);
      enlace.textContent = iniciales(user.displayName || user.email);
    } else {
      enlace.href = "login.html";
      enlace.classList.remove("is-logged");
      enlace.setAttribute("aria-label", "Iniciar sesión o registrarse");
      enlace.innerHTML = '<svg width="22" height="22" aria-hidden="true"><use href="img/iconos.svg#i-user"></use></svg>';
    }
  });
}
