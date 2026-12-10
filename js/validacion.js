// =========================================================
// validacion.js — Reglas de validación y utilidades de interfaz
// compartidas por registro y login. Las funciones "puras" (regex,
// edad, fuerza) no tocan el DOM y se pueden probar por separado.
// =========================================================

// ---------- Expresiones regulares ----------

/** Correo: parte local + @ + dominio con al menos un punto y TLD de 2+ letras */
export const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

/** Contraseña: mínimo 8 caracteres, al menos una minúscula, una mayúscula y un número */
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

/** Nombre/apellidos: letras de cualquier idioma, espacios, apóstrofo, punto y guion */
export const NOMBRE_REGEX = /^\p{L}[\p{L}' .-]{1,59}$/u;

/** Código postal español: 5 dígitos, provincia 01–52 */
export const CP_REGEX = /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/;

/** Teléfono español (opcional +34), empieza por 6, 7, 8 o 9 */
export const TELEFONO_REGEX = /^(\+34\s?)?[6789]\d{2}\s?\d{3}\s?\d{3}$/;

export const EDAD_MINIMA = 14; // LOPDGDD art. 7: edad mínima para consentir en España

// ---------- Funciones puras ----------

export function emailValido(email) {
  return EMAIL_REGEX.test(String(email).trim());
}

/** Devuelve la edad en años cumplidos o NaN si la fecha no es válida */
export function calcularEdad(fechaISO, hoy = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaISO)) return NaN;
  const [a, m, d] = fechaISO.split("-").map(Number);
  const nac = new Date(a, m - 1, d);
  if (nac.getFullYear() !== a || nac.getMonth() !== m - 1 || nac.getDate() !== d) return NaN;
  let edad = hoy.getFullYear() - a;
  const mesDiff = hoy.getMonth() - (m - 1);
  if (mesDiff < 0 || (mesDiff === 0 && hoy.getDate() < d)) edad--;
  return edad;
}

/** Nivel de fuerza de la contraseña: 0 (vacía), 1 débil, 2 media, 3 fuerte */
export function fuerzaPassword(pw) {
  if (!pw) return 0;
  let puntos = 0;
  if (pw.length >= 8) puntos++;
  if (pw.length >= 12) puntos++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) puntos++;
  if (/\d/.test(pw)) puntos++;
  if (/[^A-Za-z0-9]/.test(pw)) puntos++;
  if (!PASSWORD_REGEX.test(pw)) return 1;
  return puntos >= 5 ? 3 : 2;
}

// ---------- Utilidades de interfaz ----------

function errorDe(input) {
  const id = input.getAttribute("aria-describedby")?.split(" ").find((x) => x.endsWith("-error"));
  return id ? document.getElementById(id) : null;
}

export function mostrarError(input, mensaje) {
  input.setAttribute("aria-invalid", "true");
  input.classList.remove("is-valid");
  const el = errorDe(input);
  if (el) el.textContent = mensaje;
}

export function limpiarError(input, marcarValido = true) {
  input.removeAttribute("aria-invalid");
  input.classList.toggle("is-valid", marcarValido && input.type !== "checkbox" && input.value !== "");
  const el = errorDe(input);
  if (el) el.textContent = "";
}

/**
 * Conecta un formulario con un objeto de reglas { idCampo: (input, form) => mensaje | "" }.
 * - Valida un campo al salir de él (blur).
 * - Mientras el usuario corrige un campo ya "tocado", revalida en cada pulsación.
 * Devuelve { validarCampo, validarTodo } para usarlo al enviar.
 */
export function conectarValidacion(form, reglas) {
  const tocados = new Set();

  function validarCampo(id) {
    const input = form.elements[id];
    if (!input || !reglas[id]) return true;
    const mensaje = reglas[id](input, form);
    if (mensaje) {
      mostrarError(input, mensaje);
      return false;
    }
    limpiarError(input);
    return true;
  }

  for (const id of Object.keys(reglas)) {
    const input = form.elements[id];
    if (!input) continue;
    const evento = input.type === "checkbox" ? "change" : "input";
    input.addEventListener("blur", () => { tocados.add(id); validarCampo(id); });
    input.addEventListener(evento, () => { if (tocados.has(id) || input.type === "checkbox") validarCampo(id); });
  }

  /** Valida todo; devuelve la lista de inputs no válidos (en orden del formulario) */
  function validarTodo() {
    const invalidos = [];
    for (const id of Object.keys(reglas)) {
      tocados.add(id);
      if (!validarCampo(id)) invalidos.push(form.elements[id]);
    }
    return invalidos;
  }

  return { validarCampo, validarTodo, tocados };
}

/**
 * Botones de mostrar/ocultar contraseña.
 * Cada botón lleva data-toggle-password="idDelInput".
 * La contraseña vuelve a ocultarse sola a los 15 s ("puntualmente")
 * y siempre antes de enviar el formulario.
 */
export function conectarOjosPassword(root = document) {
  const botones = root.querySelectorAll("[data-toggle-password]");
  const temporizadores = new Map();

  function ocultar(btn, input) {
    input.type = "password";
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", "Mostrar contraseña");
    clearTimeout(temporizadores.get(btn));
  }

  botones.forEach((btn) => {
    const input = document.getElementById(btn.dataset.togglePassword);
    if (!input) return;
    btn.addEventListener("click", () => {
      const visible = input.type === "text";
      if (visible) {
        ocultar(btn, input);
      } else {
        input.type = "text";
        btn.setAttribute("aria-pressed", "true");
        btn.setAttribute("aria-label", "Ocultar contraseña");
        temporizadores.set(btn, setTimeout(() => ocultar(btn, input), 15000));
      }
      input.focus();
    });
    input.form?.addEventListener("submit", () => ocultar(btn, input));
  });
}

// ---------- Alertas y botón de envío ----------

const ICONO_ALERTA = { error: "i-alert", success: "i-check", info: "i-info" };

export function mostrarAlerta(el, tipo, mensaje) {
  el.className = `alert alert-${tipo} is-visible`;
  el.setAttribute("role", tipo === "error" ? "alert" : "status");
  el.innerHTML = `<svg aria-hidden="true"><use href="img/iconos.svg#${ICONO_ALERTA[tipo]}"></use></svg><span></span>`;
  el.querySelector("span").textContent = mensaje; // textContent: nunca inyectar HTML
}

export function ocultarAlerta(el) {
  el.className = "alert";
  el.textContent = "";
}

export function botonCargando(btn, cargando) {
  btn.disabled = cargando;
  btn.classList.toggle("is-loading", cargando);
  btn.setAttribute("aria-busy", String(cargando));
}

/** Traduce los códigos de error de Firebase Auth a mensajes comprensibles */
export function mensajeErrorFirebase(error) {
  const mapa = {
    "auth/email-already-in-use": "Ya existe una cuenta con ese correo. ¿Quieres iniciar sesión?",
    "auth/invalid-email": "El correo no tiene un formato válido.",
    "auth/weak-password": "La contraseña es demasiado débil.",
    "auth/password-does-not-meet-requirements": "La contraseña no cumple la política de seguridad.",
    "auth/invalid-credential": "Correo o contraseña incorrectos.",
    "auth/wrong-password": "Correo o contraseña incorrectos.",
    "auth/user-not-found": "Correo o contraseña incorrectos.",
    "auth/user-disabled": "Esta cuenta está desactivada. Contacta con nosotros.",
    "auth/too-many-requests": "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
    "auth/network-request-failed": "No hay conexión. Comprueba tu red e inténtalo otra vez.",
    "auth/operation-not-allowed": "El acceso con correo y contraseña no está activado en Firebase.",
    "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "La configuración de Firebase no es válida.",
    "permission-denied": "No se pudieron guardar los datos (permiso denegado por las reglas)."
  };
  return mapa[error?.code] || "Ha ocurrido un error inesperado. Inténtalo de nuevo.";
}
