// =========================================================
// accesos.js — Registro del historial de accesos en Firestore
// Ruta: usuarios/{uid}/accesos/{idAutomático}
// =========================================================
import { db, addDoc, collection, serverTimestamp } from "./firebase.js";

/**
 * Guarda la fecha y hora del acceso. Se usa serverTimestamp() para que
 * la hora la ponga el servidor de Google y no el reloj del navegador
 * (que el usuario podría manipular). Las reglas exigen fecha == request.time.
 */
export function registrarAcceso(uid, tipo = "login") {
  return addDoc(collection(db, "usuarios", uid, "accesos"), {
    fecha: serverTimestamp(),
    tipo, // "login" | "registro"
    navegador: navigator.userAgent.slice(0, 200)
  });
}
