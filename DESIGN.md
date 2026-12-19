---
version: alpha
name: webdev.tools — Forest
description: Estructura editorial suiza sobre un tema oscuro verde bosque. Una acción principal por herramienta, atajos siempre visibles y superficies sólidas para el código.
colors:
  primary: "#d7f36b"
  on-primary: "#12261e"
  background: "#12261e"
  surface: "#1a3329"
  surface-sunken: "#0d1d17"
  line: "#2c4a3d"
  line-strong: "#4a6b5c"
  text: "#e9f0e4"
  text-muted: "#b9c9bd"
  text-subtle: "#8fa898"
  code: "#d3ddd5"
  code-key: "{colors.primary}"
  code-literal: "#f3b36b"
  success: "#9ee6d0"
  danger: "#ff8f80"
  focus: "#7fd4ff"
  overlay: "#06100c"
typography:
  display:
    fontFamily: Newsreader
    fontSize: 5.5rem
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: -0.03em
  title:
    fontFamily: Newsreader
    fontSize: 2.25rem
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: -0.02em
  heading:
    fontFamily: Schibsted Grotesk
    fontSize: 1.25rem
    fontWeight: 700
    lineHeight: 1.3
  action:
    fontFamily: Schibsted Grotesk
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: Schibsted Grotesk
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Red Hat Mono
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.4
  code:
    fontFamily: Red Hat Mono
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.7
  quote:
    fontFamily: Newsreader
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.4
rounded:
  none: 0px
  sm: 4px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 14px
  lg: 22px
  xl: 36px
  gutter: 24px
  margin: 48px
  margin-mobile: 16px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 44px
    padding: 0 18px
    typography: "{typography.action}"
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.text}"
    borderColor: "{colors.line-strong}"
    rounded: "{rounded.sm}"
    height: 44px
    padding: 0 16px
  action-row:
    backgroundColor: transparent
    textColor: "{colors.text}"
    borderColor: "{colors.line}"
    rounded: "{rounded.none}"
    height: 44px
    padding: 0 14px
    typography: "{typography.action}"
  action-row-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  editor:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.code}"
    borderColor: "{colors.line}"
    rounded: "{rounded.sm}"
    padding: 18px
    typography: "{typography.code}"
  editor-output:
    borderTopColor: "{colors.primary}"
    borderTopWidth: 3px
  nav-link:
    textColor: "{colors.text-muted}"
    typography: "{typography.body}"
  nav-link-active:
    textColor: "{colors.text}"
    borderBottomColor: "{colors.primary}"
    borderBottomWidth: 2px
  status-valid:
    textColor: "{colors.primary}"
    typography: "{typography.label}"
  status-error:
    textColor: "{colors.danger}"
    typography: "{typography.label}"
  modal:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.line-strong}"
    rounded: "{rounded.sm}"
    padding: 22px
---

# webdev.tools — Forest

Sistema visual de webdev.tools a partir de la versión rediseñada. Combina la **estructura** de una grilla editorial suiza (jerarquía clara, una acción principal, atajos visibles) con un **estilo** oscuro verde bosque, tipografía serif para los títulos y un único acento lima.

Referencia visual: diseño 21 ("Hybrid — 04 structure × 12 style") del canvas de exploraciones de UI.

> Este documento reemplaza al anterior (tema glass, slate y cian). La versión previa queda en el historial de git (`git show aa9d477:DESIGN.md`).

## Overview

- **Herramienta antes que marca.** El código es el contenido principal; todo lo demás se retira visualmente.
- **Una acción principal por herramienta.** Solo una acción se pinta con `primary`. El resto son filas o botones secundarios.
- **Atajos siempre visibles.** Cada acción muestra su atajo de teclado a la derecha, en `label`.
- **Superficies sólidas.** Sin glass, sin `backdrop-blur`, sin gradientes. La profundidad se logra con tonos de verde, no con transparencias.
- **Privado y offline como identidad.** El copy lo recuerda en etiquetas cortas ("runs offline", "nothing leaves your machine").

## Colors

Un solo matiz (verde bosque) para fondos, líneas y texto, más un acento lima. El color comunica **estado o acción**, nunca decoración.

| Token | Valor | Uso |
|---|---|---|
| `background` | `#12261e` | Fondo de toda la app |
| `surface` | `#1a3329` | Modales, menús, popovers |
| `surface-sunken` | `#0d1d17` | Editores (input y output). El código siempre va sobre el tono más oscuro |
| `line` | `#2c4a3d` | Bordes y separadores de 1px |
| `line-strong` | `#4a6b5c` | Bordes de botones secundarios e inputs |
| `text` | `#e9f0e4` | Texto principal |
| `text-muted` | `#b9c9bd` | Texto secundario, links de navegación inactivos |
| `text-subtle` | `#8fa898` | Etiquetas mono, metadata |
| `primary` | `#d7f36b` | Acción activa, keys del JSON, estado válido, subrayado de navegación |
| `on-primary` | `#12261e` | Texto sobre `primary` |
| `code` | `#d3ddd5` | Texto de código |
| `code-literal` | `#f3b36b` | `true`, `false`, `null` y números en el resaltado |
| `success` | `#9ee6d0` | Toasts y confirmaciones que no sean "válido" |
| `danger` | `#ff8f80` | Errores de sintaxis, acciones destructivas |
| `focus` | `#7fd4ff` | Anillo de foco único para toda la app |
| `overlay` | `#06100c` | Fondo de modales, al 70% de opacidad |

### Contraste (WCAG 2.2)

Medido contra `background` / `surface-sunken` / `surface`:

| Token | Contraste | Mínimo |
|---|---|---|
| `text` | 13.7 / 15.0 / 11.7 | AA texto normal |
| `text-muted` | 9.2 / 10.1 / 7.8 | AA texto normal |
| `text-subtle` | 6.2 / 6.8 / 5.3 | AA texto normal, incluido 12px |
| `primary` | 12.8 / 14.0 / 10.9 | AA texto normal |
| `code-literal` | 8.7 / 9.5 / 7.4 | AA texto normal |
| `danger` | 7.2 / 7.9 / 6.1 | AA texto normal |
| `on-primary` sobre `primary` | 12.8 | AA texto normal |
| `line-strong` | 2.7 | Solo bordes decorativos; los controles se identifican además por texto |

`line` (1.6:1) nunca es el único indicador de un control: todo control lleva texto o ícono con contraste AA.

## Typography

Tres familias, cada una con un rol fijo:

- **Newsreader** (serif): solo títulos de página y frases destacadas en itálica. Nunca en controles.
- **Schibsted Grotesk**: interfaz, botones, navegación, cuerpo.
- **Red Hat Mono**: código, atajos de teclado, etiquetas de metadata (bytes, estado, rutas).

| Nivel | Token | Uso |
|---|---|---|
| Display | `display` | Título de la home y páginas de marketing. En las herramientas el nombre ("JSON.") usa `title` para dejarle el espacio al código |
| Title | `title` | Títulos de home, modales grandes |
| Heading | `heading` | Títulos de sección y de modal |
| Action | `action` | Filas de acciones y botones |
| Body | `body` | Texto de interfaz y descripciones |
| Label | `label` | Atajos, etiquetas "A — Input", tamaños en bytes, estados |
| Code | `code` | Editores |
| Quote | `quote` | Tips en itálica |

El punto final del título ("JSON**.**") va en itálica y en `primary`: es la firma visual del sistema.

## Layout

- **Grilla de 12 columnas** con `gutter` de 24px y margen lateral de 48px (16px en mobile).
- **Página de herramienta:** título compacto (`title`) en una sola línea arriba; debajo, una columna fija de 17rem (272px) con la lista de acciones y, a la derecha, los editores ocupando el resto del ancho. Los íconos de las acciones tienen ancho fijo para que las etiquetas queden alineadas. Desde 1280px los editores A y B van lado a lado; por debajo, A arriba y B abajo. El ancho máximo de la página es 1600px: el espacio es para el código.
- **Header:** marca a la izquierda, navegación de herramientas al centro y, a la derecha, idioma y búsqueda (`Ctrl K`). Reemplaza al sidebar oculto detrás de la hamburguesa.
- **Por debajo de 1024px:** la columna de acciones pasa arriba, como una fila de botones que puede desplazarse en horizontal, y los editores ocupan el ancho completo.
- **Por debajo de 640px:** la navegación de herramientas se colapsa en el buscador `Ctrl K`.

## Elevation & Depth

No hay sombras ni blur. La profundidad tiene tres niveles, todos sólidos:

1. `surface-sunken`: los editores, el nivel más bajo, donde vive el contenido.
2. `background`: el lienzo de la app.
3. `surface`: lo que flota (modales, menús), separado además por un borde `line-strong`.

## Shapes

- Radio `sm` (4px) para botones, inputs, editores y modales.
- Radio `none` para filas de acciones y separadores: forman parte de la grilla.
- Radio `full` solo para indicadores de estado (puntos).
- Líneas siempre de 1px. La única excepción es el borde superior del editor de output (3px en `primary`), que marca dónde está el resultado.

## Components

### Lista de acciones

Filas de 44px separadas por `line`: etiqueta a la izquierda y atajo en `label` a la derecha. La fila activa se pinta con `primary` y texto `on-primary` en peso 700. Reemplaza a la grilla de botones de colores del toolbar.

### Botones

- **Primary:** fondo `primary`, texto `on-primary`. Máximo uno por vista.
- **Secondary:** transparente con borde `line-strong`.
- **Link:** acciones sobre el resultado (Copy, Download, Compare, Use as input) como links de texto debajo del output.
- **Danger:** texto `danger` con borde `line-strong`; solo en acciones destructivas como limpiar el input.

Altura mínima de 44px para cualquier objetivo táctil.

### Editores

Fondo `surface-sunken`, borde `line`, radio `sm`. Encima, una etiqueta en `label`: "A — Input" o "B — Output · {acción}" a la izquierda, y metadata o estado a la derecha. El output lleva el borde superior de 3px en `primary`.

### Navegación

Links en `text-muted`. El link activo pasa a `text`, peso 700, con subrayado de 2px en `primary` y `aria-current="page"`.

### Paleta de comandos

Se abre con `Ctrl K` (o `⌘ K`) desde cualquier lugar, incluso con el foco en Monaco, y es un modal con un combobox sobre una lista agrupada.

- **Grupos:** **Acciones** (las del playground actual: ejecutar, formatear, minificar, limpiar, copiar resultado, limpiar entrada, comparar; en Timestamp, convertir y ahora; en URL, intercambiar), **Herramientas** (navegación a cada playground) y **Aplicación** (configuración, atajos, tips de JSON e idioma). Un grupo vacío no se muestra, y con un solo grupo no hay encabezados.
- **Orden:** en un playground, Acciones → Herramientas → Aplicación; en el inicio y en la 404 no hay Acciones, así que queda Herramientas → Aplicación. Al escribir se mantiene el mismo orden y solo quedan las coincidencias (sin distinguir mayúsculas ni acentos, por etiqueta, id y palabras clave).
- **Idioma:** dos entradas fijas, "Español" y "English", sin traducir, con el ícono `languages` y en todas las rutas. La del idioma activo aparece deshabilitada.
- **Atajos:** los comandos que ya tienen atajo muestran la combinación en `label` a la derecha, igual que la lista de acciones. Es solo una pista visual (`aria-hidden`): el nombre accesible de la opción sigue siendo la etiqueta. La paleta no agrega atajos nuevos.
- **Deshabilitados:** se ven en `text-subtle` con `aria-disabled`; las flechas los saltan y Enter o clic no hacen nada. Las transformaciones se deshabilitan mientras hay una operación en curso, y copiar resultado (o intercambiar, en URL) mientras no hay resultado.
- **Ejecución:** primero se cierra la paleta y después corre el comando, así el foco vuelve a quien la abrió y un comando que abre otro modal (configuración, atajos, tips) nunca deja dos overlays abiertos. Escape o clic afuera cierran sin ejecutar nada.

### Modales y toasts

Fondo `surface`, borde `line-strong`, overlay `overlay` al 70%. Los toasts van con texto en el color del estado (`success`, `danger`) sobre `surface`, sin fondos de color.

### Íconos

Todos los íconos viven en el repo como SVG (`src/components/common/icons/`) y se muestran con el componente `Icon` (`src/components/common/Icon.tsx`). No hay dependencia de una librería de íconos.

- **Estilo único:** grilla de 24, trazo `currentColor` de 1.75, extremos y uniones redondeados, sin relleno.
- **Origen:** la mayoría viene de [lucide](https://lucide.dev) (licencia ISC, aviso en `LICENSE-lucide.txt`); las marcas de lenguaje (JS, PHP, HTML, CSS, Sass) y GitHub están dibujadas en el mismo estilo, en `customPaths.ts`.
- **Tamaño y color:** heredan el tamaño (`1em`) y el color del texto que los rodea, así que se ajustan con utilidades de texto.
- **Accesibilidad:** son decorativos por defecto (`aria-hidden`); con `label` pasan a tener nombre accesible.
- No se usan clases de Font Awesome: un test de guarda lo impide.

### Foco

Un solo estilo para toda la app: `outline: 2px solid` en `focus` con `outline-offset: 2px`. Resuelve la deuda anterior de usar cian en inputs y azul en el resto.

## Do's and Don'ts

### Do

- Usar `primary` para exactamente una cosa por vista: la acción activa o el estado válido.
- Mostrar el atajo de cada acción.
- Poner el código siempre sobre `surface-sunken`.
- Usar Red Hat Mono para todo valor técnico (bytes, rutas, atajos).
- Respetar `prefers-reduced-motion`: las transiciones se limitan a color y opacidad, de 150ms.

### Don't

- No usar glass, `backdrop-blur`, gradientes ni blobs decorativos.
- No usar varios colores para distinguir acciones. Las variantes `purple`, `cyan` y `orange` del toolbar desaparecen.
- No usar Newsreader en botones, etiquetas ni código.
- No usar `uppercase` con tracking amplio: las etiquetas usan la mono en minúsculas o con mayúscula inicial.
- No usar `line` como único indicador de un control.

## Migración desde el sistema anterior

| Antes | Ahora |
|---|---|
| Fondo `#020617` con gradiente slate/indigo | `background` sólido |
| `bg-white/5`, `bg-white/10` + `backdrop-blur` | `surface` o `surface-sunken` |
| Space Grotesk para todo | Newsreader + Schibsted Grotesk + Red Hat Mono |
| Variantes de botón `primary`, `danger`, `success`, `purple`, `cyan`, `orange` | `primary` (una por vista), `secondary`, `danger` |
| Sidebar derecho tras hamburguesa | Navegación en el header + búsqueda `Ctrl K` |
| Foco cian en inputs, azul en el resto | `focus` único |
| `rounded-lg`, `rounded-xl`, `rounded-2xl` | `sm` (4px) en todo |

## Deuda de diseño pendiente

- **Modo claro:** el sistema solo define el tema oscuro. Un modo claro requiere su propia paleta y su propio chequeo de contraste.
