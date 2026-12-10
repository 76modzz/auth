# Memoria del proyecto
Sistema de registro y autenticación web con Inteligencia Artificial

**Alumno:** Luis Soler Márquez · **Fecha:** diciembre de 2026

## 1. Resumen

El proyecto añade a **MurciaGram**, la web de la tarea anterior, un sistema de registro de usuarios, inicio de sesión y área privada. El backend es **Firebase**: Authentication gestiona las credenciales y Cloud Firestore guarda los datos del perfil y el historial de accesos.

**Tecnologías:** HTML5, CSS3, JavaScript con módulos ES y el SDK 13 de Firebase cargado por CDN. No se usan frameworks.

## 2. Herramientas y modelos de IA

| Herramienta | Proveedor y modelo | Para qué se usó | Coste |
|---|---|---|---|
| Aplicación de Claude | Anthropic, Claude Opus 5.5 | Conexión con Firebase, adaptación del diseño a MurciaGram, pruebas y documentación | De pago (Claude Pro) |
| Claude Code en VS Code | Anthropic, Claude Sonnet 5.5 | Revisión del código y corrección de un fallo en móvil | De pago (Claude Pro) |
| Visual Studio Code y Live Server | Microsoft y extensión gratuita | Editar el proyecto y ejecutarlo en local | Gratuito |
| Firebase, plan Spark | Google | Autenticación y base de datos | Gratuito |

**Por qué Claude:** ya tenía una suscripción Claude Pro, que incluye Claude Code para VS Code y no necesita clave de API.

**Dificultades de configuración:** ninguna importante. Claude Code no envió el primer mensaje hasta que marqué la carpeta del proyecto como de confianza en VS Code.

## 3. Proceso de desarrollo

### 3.1 Requisitos y planificación

Se contrastó el enunciado con el proyecto para saber qué faltaba. El código se organiza en un módulo por responsabilidad: `validacion.js`, `registro.js`, `login.js`, `perfil.js`, `accesos.js` y `cabecera.js`. Solo `firebase.js` importa el SDK, así que la versión se cambia en un único archivo.

### 3.2 Diseño con design.md

El archivo `design.md` recoge colores, tipografía, espaciado, estados, iconos y adaptación a pantallas, y sirve de contexto al agente. Sus valores salen de MurciaGram: terracota, azul, fondo arena, tarjetas redondeadas y botones en píldora. La galería es la página de inicio, con el icono de usuario arriba a la derecha.

### 3.3 Formularios y validación

- Cada campo se valida al salir de él y otra vez al enviar. Si hay errores, el formulario no se envía y el foco va al primer campo incorrecto.
- El correo, la contraseña, el código postal y el teléfono se comprueban con expresiones regulares.
- El botón del ojo muestra la contraseña cambiando el tipo del campo. Se vuelve a ocultar sola a los 15 segundos.

### 3.4 Firebase

- **Registro:** se crea la cuenta en Authentication y se guardan los datos adicionales en `usuarios/{uid}`. Si Firestore falla, se borra la cuenta para no dejarla a medias.
- **Inicio de sesión:** cada acceso se guarda en `usuarios/{uid}/accesos` con la hora del servidor.

### 3.5 Seguridad y protección de datos

- La contraseña nunca se guarda en Firestore: las reglas solo admiten una lista cerrada de campos.
- Cada usuario solo puede leer y escribir sus propios datos. Los accesos no se pueden modificar ni borrar.
- El error de inicio de sesión es genérico para no revelar qué correos están registrados.
- El registro incluye información básica de RGPD y LOPDGDD, una casilla de aceptación sin premarcar y un enlace a la política completa.

## 4. Prompts y cambios del agente

### 4.1 Revisión en VS Code con Claude Code

> Lee design.md y revisa login.html y css/styles.css. Dime si respetan el sistema de diseño y lista los problemas por gravedad. Después corrige solo este: en móvil, el enlace "¿Has olvidado la contraseña?" se parte en dos líneas. Explícame el cambio antes de hacerlo.

El agente detectó nueve diferencias con `design.md`, por ejemplo colores escritos a mano y un icono de 22 px en vez de 24. Explicó la causa del fallo pedido y esperó mi aprobación:

> sí, aplica el cambio

**Cambio realizado:** añadió `flex-wrap: wrap` y `gap` a la regla `.form-meta` de `styles.css`. Cuando "Recordarme" y el enlace no caben en la misma fila, el enlace baja entero en vez de partirse. El agente lo midió en seis anchos, de 320 a 1280 px.

### 4.2 Otras instrucciones en la aplicación de Claude

| Instrucción | Resultado |
|---|---|
| Enunciado completo y "¿esto lo hicimos?" | Detectó que faltaban las claves de Firebase y que el diseño no era el de la web anterior |
| "Hazlo tú con el navegador de aquí" | Copió la configuración del proyecto de Firebase en `firebase-config.js` y comprobó los servicios en la consola |
| "Es murciagram" | Sustituyó el diseño provisional por el de MurciaGram en todas las páginas y en `design.md` |

## 5. Pruebas

| Prueba | Resultado |
|---|---|
| Enviar el registro vacío | Muestra los errores y no se envía |
| Correo con formato incorrecto | Muestra el error y no se envía |
| Contraseñas distintas | "Las contraseñas no coinciden" |
| Mostrar y ocultar la contraseña | Funciona |
| Registro correcto | Crea el usuario y guarda el perfil sin contraseña |
| Inicio de sesión con contraseña errónea | "Correo o contraseña incorrectos" |
| Inicio de sesión correcto | Entra al perfil y registra fecha y hora |
| Abrir el perfil sin sesión | Redirige al inicio de sesión |

Además, la carpeta `tests` contiene pruebas automáticas de las validaciones y de las reglas de Firestore.

## 6. Conclusiones

Lo más útil de la IA ha sido trabajar con un contexto fijo, `design.md`, y pedirle que explique los cambios antes de hacerlos. También he visto que hay que comprobar el resultado: la web parecía terminada, pero faltaba conectar Firebase y el diseño no coincidía con el de la tarea anterior. Probar el registro y el inicio de sesión de verdad fue lo que confirmó que funcionaba.

## 7. Capturas de pantalla

La carpeta `capturas` contiene el conjunto completo. Los datos personales están tapados.

![Página de inicio con el icono de acceso](capturas/01-pagina-principal-icono-acceso.png)
![Registro con errores de validación](capturas/03-registro-errores-validacion.png)
![Contraseña oculta](capturas/04a-contrasena-oculta.png)
![Contraseña visible](capturas/04b-contrasena-visible.png)
![Inicio de sesión en móvil, con el enlace corregido](capturas/10-movil-login.png)
![Error al iniciar sesión con una contraseña incorrecta](capturas/16-login-contrasena-incorrecta.jpg)
![Perfil con el historial de accesos](capturas/17-perfil-historial-accesos.jpg)
![Usuario registrado en Firebase Authentication](capturas/13-firebase-usuario-registrado.jpg)
![Datos del usuario en Firestore, sin contraseña](capturas/14-firestore-datos-usuario.jpg)
![Acceso registrado en Firestore con fecha y hora](capturas/15-firestore-accesos.jpg)
![Reglas de seguridad publicadas](capturas/12-firebase-reglas-firestore-publicadas.jpg)
![Claude Code en VS Code: revisión y propuesta](capturas/18-agente-vscode.png)
![Claude Code en VS Code: cambio aplicado](capturas/19-agente-cambio-aplicado.png)
