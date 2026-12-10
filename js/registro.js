// =========================================================
// registro.js — Formulario de registro
// 1) Validación en el navegador (complementaria)
// 2) Alta de credenciales en Firebase Authentication
// 3) Datos adicionales del perfil en Firestore (sin contraseña)
// 4) Primer registro de acceso
// =========================================================
import {
  auth, db, firebaseConfigurado,
  createUserWithEmailAndPassword, updateProfile, sendEmailVerification,
  onAuthStateChanged, doc, setDoc, serverTimestamp
} from "./firebase.js";
import { registrarAcceso } from "./accesos.js";
import {
  NOMBRE_REGEX, PASSWORD_REGEX, CP_REGEX, TELEFONO_REGEX, EDAD_MINIMA,
  emailValido, calcularEdad, fuerzaPassword,
  conectarValidacion, conectarOjosPassword,
  mostrarAlerta, ocultarAlerta, botonCargando, mensajeErrorFirebase
} from "./validacion.js";

const form = document.getElementById("form-registro");
const alerta = document.getElementById("alerta-registro");
const btnEnviar = document.getElementById("btn-registro");
const medidor = document.getElementById("fuerza");
const VERSION_POLITICA = "2026-12"; // se guarda para saber qué versión aceptó

let enviando = false;

// Si ya hay sesión iniciada, no tiene sentido registrarse
onAuthStateChanged(auth, (user) => {
  if (user && !enviando) location.replace("perfil.html");
});

// ---------- Reglas de cada campo ----------
const v = (input) => input.value.trim();

const reglas = {
  nombre: (i) =>
    !v(i) ? "Escribe tu nombre."
    : !NOMBRE_REGEX.test(v(i)) ? "El nombre solo puede contener letras (mín. 2)." : "",

  apellidos: (i) =>
    !v(i) ? "Escribe tus apellidos."
    : !NOMBRE_REGEX.test(v(i)) ? "Los apellidos solo pueden contener letras (mín. 2)." : "",

  email: (i) =>
    !v(i) ? "Escribe tu correo electrónico."
    : !emailValido(v(i)) ? "El correo no tiene un formato válido (ej.: nombre@dominio.com)." : "",

  password: (i) =>
    !i.value ? "Escribe una contraseña."
    : !PASSWORD_REGEX.test(i.value)
      ? "Debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número." : "",

  password2: (i, f) =>
    !i.value ? "Repite la contraseña."
    : i.value !== f.elements.password.value ? "Las contraseñas no coinciden." : "",

  fechaNacimiento: (i) => {
    if (!i.value) return "Indica tu fecha de nacimiento.";
    const edad = calcularEdad(i.value);
    if (Number.isNaN(edad)) return "La fecha no es válida.";
    if (edad < 0) return "La fecha no puede ser futura.";
    if (edad < EDAD_MINIMA) return `Debes tener al menos ${EDAD_MINIMA} años para registrarte.`;
    if (edad > 120) return "Revisa el año de nacimiento.";
    return "";
  },

  direccion: (i) =>
    !v(i) ? "Escribe tu dirección (calle y número)."
    : v(i).length < 5 ? "La dirección parece demasiado corta." : "",

  cp: (i) =>
    !v(i) ? "Escribe el código postal."
    : !CP_REGEX.test(v(i)) ? "El código postal debe tener 5 dígitos (01000–52999)." : "",

  ciudad: (i) => (!v(i) ? "Escribe tu localidad." : ""),

  provincia: (i) => (!v(i) ? "Escribe tu provincia." : ""),

  telefono: (i) =>
    v(i) && !TELEFONO_REGEX.test(v(i)) ? "Teléfono no válido (ej.: 612 345 678)." : "",

  privacidad: (i) =>
    !i.checked ? "Debes aceptar la política de privacidad para continuar." : ""
};

const { validarCampo, validarTodo, tocados } = conectarValidacion(form, reglas);
conectarOjosPassword(form);

// Al cambiar la contraseña: actualizar medidor y revalidar la repetición
form.elements.password.addEventListener("input", (e) => {
  const nivel = fuerzaPassword(e.target.value);
  medidor.dataset.level = String(nivel);
  medidor.querySelector(".strength-text").textContent = ["", "Débil", "Aceptable", "Fuerte"][nivel];
  if (tocados.has("password2")) validarCampo("password2");
});

// ---------- Envío ----------
form.addEventListener("submit", async (e) => {
  e.preventDefault(); // nunca se envía el formulario "a lo bruto"
  if (enviando) return;
  ocultarAlerta(alerta);

  const invalidos = validarTodo();
  if (invalidos.length) {
    mostrarAlerta(alerta, "error",
      invalidos.length === 1 ? "Revisa el campo marcado en rojo."
                             : `Revisa los ${invalidos.length} campos marcados en rojo.`);
    invalidos[0].focus();
    return;
  }

  if (!firebaseConfigurado) {
    mostrarAlerta(alerta, "info",
      "Validación correcta ✔. Falta configurar Firebase en js/firebase-config.js para crear la cuenta.");
    return;
  }

  const f = form.elements;
  const email = f.email.value.trim().toLowerCase();
  const nombre = f.nombre.value.trim();
  const apellidos = f.apellidos.value.trim();

  enviando = true;
  botonCargando(btnEnviar, true);
  let credencial = null;

  try {
    // 1) Credenciales → Firebase Authentication (la contraseña SOLO viaja aquí)
    credencial = await createUserWithEmailAndPassword(auth, email, f.password.value);
    const { user } = credencial;
    await updateProfile(user, { displayName: `${nombre} ${apellidos}` });

    // 2) Datos adicionales → Firestore, en un documento cuyo id es el uid
    await setDoc(doc(db, "usuarios", user.uid), {
      nombre,
      apellidos,
      email,
      fechaNacimiento: f.fechaNacimiento.value,
      direccion: {
        calle: f.direccion.value.trim(),
        cp: f.cp.value.trim(),
        ciudad: f.ciudad.value.trim(),
        provincia: f.provincia.value.trim()
      },
      telefono: f.telefono.value.trim() || null,
      aceptaPrivacidad: true,
      aceptaComunicaciones: f.comunicaciones.checked,
      versionPolitica: VERSION_POLITICA,
      creadoEn: serverTimestamp()
    });

    // 3) Primer acceso
    await registrarAcceso(user.uid, "registro");

    // 4) Correo de verificación (no bloquea el flujo si falla)
    sendEmailVerification(user).catch(() => {});

    mostrarAlerta(alerta, "success", "¡Cuenta creada! Te estamos llevando a tu perfil…");
    setTimeout(() => location.replace("perfil.html"), 900);
  } catch (error) {
    console.error(error);
    // Si la cuenta se creó pero Firestore falló, se deshace el alta para
    // no dejar un usuario "a medias" sin datos de perfil.
    if (credencial?.user) {
      await credencial.user.delete().catch(() => {});
    }
    mostrarAlerta(alerta, "error", mensajeErrorFirebase(error));
    if (error.code === "auth/email-already-in-use") f.email.focus();
    enviando = false;
    botonCargando(btnEnviar, false);
  }
});
