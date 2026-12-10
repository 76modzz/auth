# design.md — Sistema de diseño de la aplicación

> **Para el agente de IA:** este archivo es la fuente única de verdad visual del proyecto.
> Antes de crear o modificar cualquier HTML/CSS, léelo entero. No inventes colores, tamaños
> ni radios: usa **siempre** las variables CSS (`var(--…)`) definidas en `css/styles.css`,
> que son la traducción exacta de los tokens de este documento. Si necesitas un valor nuevo,
> propón añadirlo aquí primero.

> **Identidad visual:** los tokens proceden de **MurciaGram**, la web de la tarea anterior
> (`css/murciagram.css`): terracota, azul mediterráneo, fondo arena, tarjetas de 16 px, botones
> en píldora y tipografía del sistema. La galería de MurciaGram es la página de inicio
> (`index.html`) y las páginas de acceso usan `css/styles.css`.

---

## 0. Principios

1. **Claridad antes que decoración.** Un formulario se rellena, no se contempla. Cada pantalla tiene una sola acción principal.
2. **Estados visibles.** El usuario siempre sabe dónde está el foco, qué campo está mal y por qué.
3. **Coherencia.** Registro, login, perfil y la web principal comparten cabecera, tipografía, colores y componentes.
4. **Accesible por defecto.** Contraste mínimo AA (4.5:1 en texto), foco siempre visible, objetivos táctiles ≥ 44 px, mensajes de error asociados al campo con `aria-describedby`.

---

## 1. Color

### 1.1 Paleta principal

| Token | Valor | Uso |
|---|---|---|
| `--color-primary` | `#C8553D` | Logo, foco, subrayados y acentos |
| `--color-primary-strong` | `#B94A33` | Terracota algo más oscuro: fondo del botón principal y enlaces (contraste AA con blanco) |
| `--color-primary-hover` | `#9D3D29` | Hover del botón principal |
| `--color-primary-active` | `#7F2F1E` | Pulsado (`:active`) |
| `--color-primary-soft` | `#FBE3DB` | Fondo de anillo de foco, badges |
| `--color-ink` | `#2B2420` | Texto principal, titulares |
| `--color-ink-soft` | `#574D45` | Texto secundario, etiquetas |
| `--color-ink-muted` | `#6F655D` | Ayudas, placeholder, metadatos |

### 1.2 Paleta secundaria

| Token | Valor | Uso |
|---|---|---|
| `--color-secondary` | `#2A6F97` | Segunda mitad del logo, icono de usuario, cabecera de perfil |
| `--color-secondary-soft` | `#E4EFF5` | Fondos informativos, avisos neutros |
| `--color-bg` | `#FAF6F1` | Fondo general de la página (arena) |
| `--color-surface` | `#FFFFFF` | Tarjetas y campos |
| `--color-border` | `#E6DFD6` | Bordes de campos y separadores |
| `--color-border-strong` | `#B9B2A5` | Borde en hover |

### 1.3 Colores semánticos

| Token | Valor | Uso |
|---|---|---|
| `--color-error` | `#C62828` | Borde y texto de error |
| `--color-error-soft` | `#FDECEC` | Fondo de alertas de error |
| `--color-success` | `#2E7D4F` | Campo válido, alertas de éxito |
| `--color-success-soft` | `#E7F4EC` | Fondo de alertas de éxito |
| `--color-warning` | `#B26A00` | Fuerza de contraseña media |
| `--color-disabled` | `#ECE9E3` | Fondo de elementos deshabilitados |

---

## 2. Tipografía

- **Titulares, texto e interfaz:** tipografía del sistema, igual que en MurciaGram. Titulares en 600–700 y texto en 400–600.
- **Pila:** `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.

### Jerarquía

| Token | Tamaño | Peso | Interlineado | Uso |
|---|---|---|---|---|
| `--fs-display` | `clamp(2rem, 4vw, 2.75rem)` | 700 | 1.1 | Titular del panel de marca |
| `--fs-h1` | `1.75rem` (28 px) | 700 | 1.2 | Título del formulario |
| `--fs-h2` | `1.25rem` (20 px) | 600 | 1.3 | Secciones del formulario (fieldset) |
| `--fs-body` | `1rem` (16 px) | 400 | 1.5 | Texto general y valor de los campos |
| `--fs-label` | `0.875rem` (14 px) | 500 | 1.4 | Etiquetas (`label`) |
| `--fs-small` | `0.8125rem` (13 px) | 400 | 1.4 | Ayudas, errores, metadatos |

Los campos usan **siempre 16 px** para evitar el zoom automático de iOS.

---

## 3. Espaciado y tamaños

Escala base de **4 px**:

| Token | Valor |
|---|---|
| `--space-1` | 4 px |
| `--space-2` | 8 px |
| `--space-3` | 12 px |
| `--space-4` | 16 px |
| `--space-5` | 24 px |
| `--space-6` | 32 px |
| `--space-7` | 48 px |
| `--space-8` | 64 px |

- Altura de campos y botones: **48 px** (`--control-h`).
- Ancho máximo del formulario de login: **400 px**; del de registro: **560 px**.
- Separación entre campos: `--space-4`; entre secciones (fieldset): `--space-6`.
- Padding de tarjeta: `--space-6` en escritorio, `--space-5` en móvil.

---

## 4. Bordes, radios y sombras

| Token | Valor | Uso |
|---|---|---|
| `--radius-sm` | 6 px | Badges, checkbox |
| `--radius-md` | 10 px | Campos y alertas |
| `--radius-lg` | 16 px | Tarjetas |
| `--radius-full` | 999 px | Botones, avatar, icono de usuario |
| `--border-w` | 1.5 px | Borde de campos |
| `--shadow-sm` | `0 1px 2px rgba(40,30,20,.06)` | Campos |
| `--shadow-md` | `0 8px 24px rgba(40,30,20,.14)` | Tarjetas |
| `--shadow-focus` | `0 0 0 4px var(--color-primary-soft)` | Anillo de foco |

---

## 5. Componentes

### 5.1 Campo de formulario (`.field`)

Estructura obligatoria:

```html
<div class="field">
  <label for="email">Correo electrónico</label>
  <div class="input-wrap">
    <svg class="input-icon">…</svg>
    <input id="email" type="email" aria-describedby="email-error" …>
  </div>
  <p class="field-hint">Texto de ayuda opcional</p>
  <p class="field-error" id="email-error" aria-live="polite"></p>
</div>
```

- Fondo `--color-surface`, borde `--border-w` `--color-border`, radio `--radius-md`, altura `--control-h`.
- Icono a la izquierda (20 px, color `--color-ink-muted`), padding izquierdo 44 px.
- Placeholder en `--color-ink-muted`, nunca sustituye a la etiqueta.

### 5.2 Botones

| Variante | Fondo | Texto | Borde |
|---|---|---|---|
| `.btn-primary` | `--color-primary-strong` | blanco | — |
| `.btn-secondary` | transparente | `--color-ink` | `--color-border` |
| `.btn-icon` (ojo de contraseña) | transparente | `--color-ink-muted` | — |

Altura 48 px, radio `--radius-full` (píldora, como "Guardar en mi tablero"), texto 1rem peso 600, ancho completo dentro del formulario.

### 5.3 Alertas (`.alert`)

Bloque con icono, radio `--radius-md`, borde izquierdo de 4 px del color semántico, fondo `*-soft`. Variantes: `.alert-error`, `.alert-success`, `.alert-info`.

---

## 6. Estados de los elementos

| Estado | Campo | Botón principal |
|---|---|---|
| **Normal** | Borde `--color-border` | Fondo `--color-primary-strong` |
| **Hover** | Borde `--color-border-strong` | Fondo `--color-primary-hover` |
| **Foco** (`:focus-visible`) | Borde `--color-primary` + `--shadow-focus` | Contorno 3 px `--color-primary-soft` + offset 2 px |
| **Activo** (`:active`) | — | Fondo `--color-primary-active`, `scale(.97)` |
| **Error** (`[aria-invalid="true"]`) | Borde `--color-error`, icono en rojo, mensaje `--color-error` con icono ⚠ | — |
| **Válido** (`.is-valid`) | Borde `--color-success` | — |
| **Deshabilitado** | Fondo `--color-disabled`, texto `--color-ink-muted`, `cursor: not-allowed` | Opacidad 0.55, sin hover |
| **Cargando** (`.is-loading`) | — | Spinner a la izquierda del texto, deshabilitado |

El error se muestra **al salir del campo** (`blur`) o **al enviar**; mientras el usuario corrige, se revalida en cada pulsación.

---

## 7. Adaptación a pantallas (responsive)

Enfoque **mobile-first**.

| Punto de corte | Comportamiento |
|---|---|
| `< 600 px` | Una columna. El panel de marca se reduce a una franja superior con foto y titular corto. Tarjeta con borde y sin sombra, ocupa todo el ancho con `--space-5` de padding. |
| `≥ 600 px` | Campos de registro en 2 columnas cuando son cortos (nombre/apellidos, CP/ciudad). |
| `≥ 960 px` | Layout dividido: panel de marca a la izquierda (40 %), formulario a la derecha (60 %). |

- Nada de scroll horizontal; imágenes y SVG con `max-width: 100%`.
- Objetivos táctiles mínimos de 44×44 px (incluido el botón del ojo).
- Se respeta `prefers-reduced-motion` desactivando transiciones.

---

## 8. Iconos y elementos gráficos

- **Estilo:** iconos de línea (tipo *Lucide*), trazo 2 px, extremos redondeados, 20 px en campos y 24 px en cabecera. SVG inline con `stroke="currentColor"` para heredar color.
- **Iconos usados:** usuario, correo (sobre), candado, ojo / ojo tachado, calendario, mapa (chincheta), teléfono, alerta, check, salir.
- **Icono de acceso en la cabecera:** círculo de 44 px con icono de usuario, esquina superior derecha, enlaza a `login.html`. Con sesión iniciada muestra las iniciales del usuario y enlaza a `perfil.html`.
- **Elemento gráfico de marca:** fotos de municipios de la galería de MurciaGram en el panel lateral (Cartagena en el login, Calblanque en el registro), con degradado oscuro `#2B2420` para que el texto se lea.
- Iconos decorativos con `aria-hidden="true"`; los botones de solo icono llevan `aria-label`.

---

## 9. Microcopys de validación

Mensajes en segunda persona, cortos y que digan **cómo arreglarlo**:

- "Escribe tu nombre."
- "El correo no tiene un formato válido (ej.: nombre@dominio.com)."
- "La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número."
- "Las contraseñas no coinciden."
- "Debes tener al menos 14 años para registrarte."
- "El código postal debe tener 5 dígitos."
- "Debes aceptar la política de privacidad para continuar."
- Login (genérico, sin revelar si el correo existe): "Correo o contraseña incorrectos."
