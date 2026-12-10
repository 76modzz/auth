// =========================================================
// login.js — Formulario de autenticación
// =========================================================
import {
  auth, firebaseConfigurado,
  signInWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged,
  setPersistence, browserLocalPersistence, browserSessionPersistence
} from "./firebase.js";
import { registrarAcceso } from "./accesos.js";
import {
  emailValido, conectarValidacion, conectarOjosPassword,
  mostrarAlerta, ocultarAlerta, botonCargando, mensajeErrorFirebase, mostrarError
} from "./validacion.js";

const form = document.getElementById("form-login");
const alerta = document.getElementById("alerta-login");
const btnEnviar = document.getElementById("btn-login");
const btnOlvido = document.getElementById("btn-olvido");

let enviando = false;

onAuthStateChanged(auth, (user) => {
  if (user && !enviando) location.replace("perfil.html");
});

const reglas = {
  email: (i) =>
    !i.value.trim() ? "Escribe tu correo electrónico."
    : !emailValido(i.value) ? "El correo no tiene un formato válido (ej.: nombre@dominio.com)." : "",
  password: (i) => (!i.value ? "Escribe tu contraseña." : "")
};

const { validarTodo } = conectarValidacion(form, reglas);
conectarOjosPassword(form);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (enviando) return;
  ocultarAlerta(alerta);

  const invalidos = validarTodo();
  if (invalidos.length) {
    invalidos[0].focus();
    return;
  }

  if (!firebaseConfigurado) {
    mostrarAlerta(alerta, "info",
      "Validación correcta ✔. Falta configurar Firebase en js/firebase-config.js para iniciar sesión.");
    return;
  }

  const email = form.elements.email.value.trim().toLowerCase();
  const recordar = form.elements.recordar.checked;

  enviando = true;
  botonCargando(btnEnviar, true);

  try {
    // "Recordarme": sesión persistente (local) o solo mientras dure la pestaña (session)
    await setPersistence(auth, recordar ? browserLocalPersistence : browserSessionPersistence);
    const { user } = await signInWithEmailAndPassword(auth, email, form.elements.password.value);

    // Registro de la fecha y hora del acceso
    await registrarAcceso(user.uid, "login");

    location.replace("perfil.html");
  } catch (error) {
    console.error(error);
    mostrarAlerta(alerta, "error", mensajeErrorFirebase(error));
    form.elements.password.value = "";
    form.elements.password.focus();
    enviando = false;
    botonCargando(btnEnviar, false);
  }
});

// ---------- ¿Olvidaste tu contraseña? ----------
btnOlvido.addEventListener("click", async () => {
  ocultarAlerta(alerta);
  const input = form.elements.email;
  if (!emailValido(input.value)) {
    mostrarError(input, "Escribe tu correo arriba para enviarte el enlace.");
    input.focus();
    return;
  }
  if (!firebaseConfigurado) {
    mostrarAlerta(alerta, "info", "Falta configurar Firebase para enviar el correo.");
    return;
  }
  try {
    await sendPasswordResetEmail(auth, input.value.trim().toLowerCase());
  } catch (error) {
    console.error(error);
  }
  // Mensaje idéntico exista o no la cuenta: no revela qué correos están registrados
  mostrarAlerta(alerta, "success",
    "Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.");
});
