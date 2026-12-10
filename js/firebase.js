// =========================================================
// Inicialización de Firebase (único punto de entrada al SDK)
// Todas las páginas importan desde aquí, así la versión del SDK
// solo se cambia en un sitio.
// =========================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

export {
  doc,
  setDoc,
  getDoc,
  addDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

/** true cuando firebase-config.js ya tiene los datos reales del proyecto */
export const firebaseConfigurado = !Object.values(firebaseConfig)
  .some((v) => String(v).includes("TU_"));

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
auth.languageCode = "es"; // correos de verificación / recuperación en español

export const db = getFirestore(app);

/** Muestra la franja amarilla de aviso si falta la configuración */
export function avisarSiFaltaConfig() {
  if (firebaseConfigurado) return;
  const banner = document.querySelector(".config-banner");
  if (banner) banner.classList.add("is-visible");
}
