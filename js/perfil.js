// =========================================================
// perfil.js — Área privada: datos del usuario + historial de accesos
// Solo accesible con sesión iniciada.
// =========================================================
import {
  auth, db, firebaseConfigurado, onAuthStateChanged, signOut,
  doc, getDoc, collection, query, orderBy, limit, getDocs
} from "./firebase.js";

const $ = (id) => document.getElementById(id);

if (!firebaseConfigurado) {
  location.replace("login.html");
}

const formatoFecha = new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeStyle: "short" });

function iniciales(texto = "") {
  return texto.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

function navegadorCorto(ua = "") {
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\//.test(ua)) return "Opera";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Chrome\//.test(ua)) return "Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "Navegador";
}

function pintarDato(id, valor) {
  $(id).textContent = valor || "—"; // textContent: los datos del usuario nunca se tratan como HTML
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    location.replace("login.html"); // protección de la página
    return;
  }

  $("nombre-usuario").textContent = user.displayName || user.email;
  $("email-usuario").textContent = user.email;
  $("avatar").textContent = iniciales(user.displayName || user.email);
  $("aviso-verificacion").hidden = user.emailVerified;

  try {
    // Datos adicionales del perfil
    const snap = await getDoc(doc(db, "usuarios", user.uid));
    if (snap.exists()) {
      const d = snap.data();
      pintarDato("p-nombre", `${d.nombre} ${d.apellidos}`);
      pintarDato("p-email", d.email);
      pintarDato("p-nacimiento",
        d.fechaNacimiento ? new Date(d.fechaNacimiento + "T00:00").toLocaleDateString("es-ES") : "");
      pintarDato("p-direccion",
        d.direccion ? `${d.direccion.calle}, ${d.direccion.cp} ${d.direccion.ciudad} (${d.direccion.provincia})` : "");
      pintarDato("p-telefono", d.telefono);
      pintarDato("p-alta", d.creadoEn ? formatoFecha.format(d.creadoEn.toDate()) : "");
    }

    // Últimos 10 accesos, del más reciente al más antiguo
    const q = query(collection(db, "usuarios", user.uid, "accesos"), orderBy("fecha", "desc"), limit(10));
    const accesos = await getDocs(q);
    const lista = $("lista-accesos");
    lista.innerHTML = "";

    if (accesos.empty) {
      lista.innerHTML = '<li class="muted">Todavía no hay accesos registrados.</li>';
    }

    accesos.forEach((a, indice) => {
      const { fecha, tipo, navegador } = a.data();
      const li = document.createElement("li");
      const izq = document.createElement("span");
      izq.textContent = fecha ? formatoFecha.format(fecha.toDate()) : "Ahora mismo";
      if (indice === 0) {
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = "Actual";
        izq.append(" ", badge);
      }
      const der = document.createElement("span");
      der.className = "muted";
      der.textContent = `${tipo === "registro" ? "Registro" : "Login"} · ${navegadorCorto(navegador)}`;
      li.append(izq, der);
      lista.append(li);
    });
  } catch (error) {
    console.error(error);
    $("lista-accesos").innerHTML = '<li class="muted">No se pudo cargar la información.</li>';
  }
});

$("btn-salir").addEventListener("click", async () => {
  await signOut(auth);
  location.replace("index.html");
});
