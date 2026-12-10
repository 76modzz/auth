# MurciaGram · Sistema de registro y autenticación con Firebase

Aplicación web (HTML + CSS + JavaScript sin frameworks) con registro, login, área privada con historial de accesos y backend en **Firebase Authentication + Cloud Firestore**.

## Estructura

```
proyecto-auth/
├── design.md              ← sistema de diseño (contexto para el agente de IA)
├── index.html             ← galería de MurciaGram (tarea anterior) con icono de acceso
├── registro.html          ← formulario de registro
├── login.html             ← formulario de inicio de sesión
├── perfil.html            ← área privada: datos + últimos accesos
├── privacidad.html        ← política de privacidad (RGPD / LOPDGDD)
├── css/murciagram.css     ← estilos de la galería (tarea anterior)
├── css/styles.css         ← estilos de acceso; el bloque :root son los tokens de design.md
├── assets/img/            ← fotos de la galería
├── img/iconos.svg         ← sprite de iconos de línea
├── js/
│   ├── firebase-config.js ← ⚠ tus claves del proyecto
│   ├── firebase.js        ← inicialización del SDK (único punto de importación)
│   ├── validacion.js      ← regex, validaciones, mostrar/ocultar contraseña, alertas
│   ├── registro.js        ← lógica del registro
│   ├── login.js           ← lógica del login (+ recuperar contraseña)
│   ├── perfil.js          ← carga de perfil e historial, cerrar sesión
│   ├── accesos.js         ← guarda la fecha/hora de cada acceso
│   └── cabecera.js        ← icono de usuario de la esquina superior derecha
├── firestore.rules        ← reglas de seguridad de Firestore
├── firebase.json          ← despliegue (Hosting + reglas)
├── tests/                 ← pruebas de validación y de reglas
└── MEMORIA.md             ← memoria del proyecto
```

## Puesta en marcha

### 1. Crear el proyecto en Firebase
1. Entra en <https://console.firebase.google.com> → **Añadir proyecto** (puedes desactivar Analytics).
2. **Authentication** → Comenzar → **Método de acceso** → activa **Correo electrónico/contraseña**.
3. *(Recomendado)* Authentication → **Configuración** → **Política de contraseñas**: mínimo 8, mayúsculas, minúsculas y números, en modo *Exigir*. Así la regla de la contraseña también se comprueba en el backend.
4. Comprueba que esté activada la **protección contra la enumeración de correos** (Authentication → Configuración → Acciones de usuario). Viene activada por defecto.
5. **Firestore Database** → Crear base de datos → modo **producción** → ubicación `europe-southwest1` (Madrid) o `eur3`.
6. Firestore → **Reglas** → pega el contenido de `firestore.rules` → **Publicar**.
7. Configuración del proyecto (⚙) → **Tus apps** → icono `</>` (web) → registra la app → copia el objeto `firebaseConfig` en `js/firebase-config.js`.

### 2. Ejecutar en local
Los módulos ES **no funcionan abriendo el archivo con doble clic** (`file://`). Usa un servidor:

- VS Code: extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*.
- O en terminal: `npx serve .` o `python -m http.server 5500`.

Añade `localhost` (y `127.0.0.1`) en Authentication → Configuración → **Dominios autorizados** si no aparece.

### 3. Desplegar (opcional)
```bash
npm install -g firebase-tools
firebase login
firebase use --add            # elige tu proyecto
firebase deploy               # sube la web (Hosting) y las reglas
```

### 4. Proteger la API key
La `apiKey` de Firebase no es secreta, pero conviene restringirla: Google Cloud Console → APIs y servicios → Credenciales → tu clave → **Restricciones de aplicaciones: sitios web** → añade `localhost` y tu dominio de Firebase Hosting.

## Modelo de datos (Firestore)

```
usuarios/{uid}                       ← id = uid de Firebase Auth
  nombre, apellidos, email, fechaNacimiento ("AAAA-MM-DD"),
  direccion { calle, cp, ciudad, provincia }, telefono | null,
  aceptaPrivacidad: true, aceptaComunicaciones: bool,
  versionPolitica, creadoEn (timestamp del servidor)

usuarios/{uid}/accesos/{autoId}
  fecha (timestamp del servidor), tipo ("login" | "registro"), navegador
```

La contraseña **nunca** se guarda en Firestore: solo la recibe Firebase Authentication. Las reglas rechazan cualquier documento con un campo no previsto (incluido `password`).

## Pruebas

```bash
# Validaciones (no necesita Firebase)
node tests/validacion.test.mjs

# Reglas de seguridad en el emulador (necesita Java)
npm i -D firebase-tools @firebase/rules-unit-testing firebase
npx firebase emulators:exec --only firestore --project demo-auth "node tests/reglas.test.mjs"
```
Para el emulador, añade a `firebase.json`: `"emulators": { "firestore": { "port": 8085 } }`.

Resultado actual: 21/21 pruebas de validación y 17/17 pruebas de reglas superadas.

## Coherencia con la web anterior
La página de inicio es la galería de MurciaGram (tarea anterior) con el icono de usuario añadido arriba a la derecha. Las páginas de acceso reutilizan sus colores, tipografía, tarjetas, botones y fotos, recogidos en `design.md`.

El proyecto de Firebase se llama `nexo-auth-luis` porque se creó antes de integrar MurciaGram; el nombre es interno y el ID no se puede cambiar.
