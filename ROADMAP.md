# ROADMAP — webdev.tools

PWA de herramientas para desarrolladores web. React 19 + Vite 6 + TypeScript 5.9.

---

## Completado

### Core

- [x] Arquitectura PlaygroundEngine — interfaz unificada para todos los playgrounds
- [x] GenericPlayground shell — componente único que consume cualquier engine
- [x] Worker offloading — inputs ≥ 100KB van a Web Worker, menores corren sync en main thread
- [x] PWA + Workbox — cacheo offline, autoUpdate
- [x] Precache liviano — solo el shell y las herramientas livianas; cada playground (editor, formateadores, workers) se cachea al abrirlo
- [x] i18n — español (default) e inglés con i18next
- [x] Monaco Editor — lazy loaded, chunk separado
- [x] React Router DOM 7 — routing por playground
- [x] ~~Storybook 10~~ — removido (2026-11-25): no se usaba ni corría en CI
- [x] Testing matrix estricta — verify-architecture.js valida 12 archivos requeridos por playground
- [x] Coverage threshold — lines 88%, functions 79%, branches 86%
- [x] CI hardening + E2E gap fill for colors/hash/password/timestamp playgrounds
- [X] Arreglar error para abrir/cerrar toolbar (no funciona si abris desde el medio y cerras con boton)
- [x] Migración de linting a `@eslint-react/eslint-plugin` + ESLint 10 — reglas type-aware para React 19 (reemplaza `eslint-plugin-react`); cascada typescript-eslint 8.61 y react-hooks 7.1
- [x] Previews sociales por ruta — imágenes Open Graph 1200×630 generadas en build (satori + resvg) y HTML prerenderizado por playground con title, description, canonical, OG/Twitter y JSON-LD
- [x] SEO básico — `robots.txt` y `sitemap.xml` generados en build; rutas desconocidas muestran una página 404 con `noindex` en lugar de redirigir al inicio
- [x] Scripts de test multiplataforma — el heap de Node se define en `nodeOptions` de `pnpm-workspace.yaml` en lugar de `NODE_OPTIONS=...` inline, que fallaba en Windows

### Playgrounds

- [x] JSON — format, minify, JSONPath history (IndexedDB), diff
- [x] JavaScript — format, minify, transform
- [x] HTML — format, minify, clean
- [x] CSS — format, minify, validate (css-tree)
- [x] PHP — format, validate, parse, highlight errors, execute (client-side via `@php-wasm/web`, lazy load ~15MB)
  - Stack: `php-parser` (AST/validate) + formatter heurístico propio + `@php-wasm/web` para ejecución
  - Servicios en `services/php/transform.ts`, `services/php/phpExecutor.ts`, adapter `usePhpPlaygroundActions`, página `PhpPlayground.tsx`
- [x] JWT — decodifica header y payload, fechas y vencimiento; no guarda el token ni verifica la firma
- [x] Sass / Less — compila SCSS, Sass indentado y Less a CSS; format (SCSS y Less), minify
- [x] SQL — format, validate, minify, execute (SQLite WASM via sql.js)
- [x] Colors — conversión entre formatos de color
- [x] Hash — generación de hashes
- [x] Password — generador de contraseñas
- [x] Timestamp — conversión de timestamps
- [x] Limpiar vacíos — JS / HTML / CSS
- [x] DESIGN.md con el diseño del proyecto
- [x] Config modal para PHP y SQL (indentSize, tabWidth, autoCopy)
- [x] Ocultar botón config cuando el playground no tiene modal (`hasConfigModal` en engine)

### Rediseño Forest (DESIGN.md) — PR #84

- [x] Tokens Forest (Tailwind, Monaco, OG images) con tests de sincronía y guard anti estilos legacy (`noLegacyStyles.test.ts`)
- [x] Fuentes autoalojadas (Newsreader, Schibsted Grotesk, Red Hat Mono); se elimina Space Grotesk
- [x] Header con navegación de herramientas, idioma y búsqueda `Ctrl K` (diálogo mínimo de búsqueda de herramientas); reemplaza al sidebar
- [x] Lista de acciones con atajos visibles y una sola acción `primary` por vista
- [x] Editores con etiquetas "A — Input" / "B — Output · acción"
- [x] Íconos: Font Awesome reemplazado por SVG propios en `src/components/common/icons/` (base lucide, ISC, más marcas de lenguaje dibujadas en el mismo estilo), mostrados con el componente `Icon`; sin dependencia de librería de íconos
- [x] Favicon, íconos PWA y apple touch icon con la identidad Forest
- Nota: los playgrounds sin botón de ejecución explícito (url, base64, colors) no tienen acción `primary`.

### Paleta de comandos

- [x] Paleta de comandos completa (`Ctrl K`): acciones del playground, herramientas y aplicación (configuración, atajos, tips de JSON e idioma), con atajos visibles, comandos deshabilitados y ejecución después de cerrar

---

## En progreso

Nada por ahora.

---

## Próximo

- [ ] Modo claro: el sistema de diseño solo define el tema oscuro (deuda del rediseño Forest)

- [x] Base64 encoder/decoder
- [x] URL encoder/decoder
- [ ] TypeScript playground
- [ ] Transformación de JSON a TOML, CSV, XML, YAML
- [ ] Convertidor de unidades de CSS
- [ ] Generador de QR codes
- [ ] Playground de Markdown con preview
- [ ] Regex tester con visualización de grupos
- [ ] Visor de SQL (ANALIZAR ANTES)
- [ ] Share URL — compartir playground con contenido pre-cargado via query params (`?input=...`) para facilitar colaboración (ANALIZAR ANTES: tamaño máximo de URL, encoding, compresión)
