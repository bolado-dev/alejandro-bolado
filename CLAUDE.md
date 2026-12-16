# alejandro-bolado

Portfolio personal (Next.js App Router + Tailwind, pnpm). El contenido vive en
`content/` como Markdown y JSON; no hay base de datos.

```bash
pnpm dev          # desarrollo
pnpm typecheck    # tsc --noEmit
pnpm lint
pnpm build        # sincroniza imágenes de writeups y compila
```

## Ciberseguridad: el planning de máquinas

La hoja de ruta es el **Planning de Estudio con S4vitar** (Google Sheet público,
305 máquinas de HackTheBox con técnicas, certificaciones y vídeo). Está volcada
en `content/machines.json`:

```bash
pnpm sync:machines            # regenera el JSON desde el sheet
pnpm sync:machine-images      # descarga los avatares a public/machines/
```

Reglas del modelo de datos, que conviene no romper:

- **El writeup es la única fuente de verdad del progreso.** Una máquina está
  hecha si existe `content/writeups/<slug>/index.md` con su mismo slug. En
  `machines.json` no se guarda ningún estado (`lib/machines.ts` lo cruza en
  runtime).
- **`sheetIndex` es el orden del sheet** (0 = arriba del todo), que es el orden
  en el que S4vitar publicó los vídeos y el orden en el que Alejandro va
  haciendo las máquinas. Es lo que da sentido a "cuál toca".

### Qué máquina toca

```bash
pnpm maquina                  # siguiente de cada dificultad + resumen
pnpm maquina facil            # la próxima fácil, con técnicas, certs y vídeo
pnpm maquina facil -n 10      # y las 10 siguientes
pnpm maquina facil --saltadas # las que se dejó atrás por el camino
```

"Siguiente" = la pendiente con el `sheetIndex` más bajo **por encima** de la
última hecha en esa dificultad. Las pendientes por debajo de ese punto son
saltos antiguos y no cuentan como siguiente (hay un bloque grande de fáciles
saltadas entre los índices 104 y 181, máquinas viejas tipo Legacy o Devel).

### Escribir un writeup

```bash
pnpm writeup bizness          # crea content/writeups/bizness/index.md
```

Deja el frontmatter y la estructura habitual rellenados desde el sheet (título,
OS, IP, técnicas, certs). A partir de ahí:

- El **slug de la carpeta debe coincidir** con el de `machines.json`: de ahí
  salen el avatar de HTB y el cruce de "hecha/pendiente".
- Frontmatter: `title`, `os`, `published` (ISO), `tags`, `category: HackTheBox`.
  La dificultad va como etiqueta **en inglés** (`Easy`, `Medium`, `Hard`,
  `Insane`), que es como la lee `lib/writeups.ts`; las certificaciones, con su
  nombre del sheet (`eWPT`, `OSCP`, `eJPT`…).
- No hace falta `logo.png`: el avatar sale de `public/machines/<slug>.png`.
- Las capturas van junto al `index.md` (`1.png`, `2.png`…) y se referencian en
  relativo; `pnpm build` las copia a `public/writeups/<slug>/`.
- Estructura habitual: Información Básica (Técnicas vistas / Preparación) →
  Reconocimiento (Nmap) → explotación → escalada de privilegios. En español,
  tuteando, con los comandos en bloques `bash` y su salida en bloques sueltos.

## Estructura y estética

Las tres partes del sitio —portada, `/cybersec` y `/visuals`— se construyen con
las mismas piezas. Si una página nueva no las usa, desentona.

- **Medida.** Columna de 640px, cuerpo de 17px, interlínea 1.65 (`Columna` en
  `components/pagina.tsx`). Las páginas con rejilla (máquinas, writeups,
  galerías) usan `Ancho` (1200px) pero su cabecera y su texto siguen midiendo
  640 con `Cabecera` y `Medida`: se ensancha la rejilla, nunca el texto.
- **Cabecera de página.** Rótulo al 0.9em, titular `clamp(1.6rem, 3.4vw, 2.1rem)`
  en peso medio y entradilla. No hay titulares de cartel en ningún sitio: lo que
  distingue a un titular es el peso y el tracking, no el tamaño.
- **Listados.** `Seccion` + `Fila` + `Tesela`/`TeselaIcono` (`components/seccion.tsx`),
  separados por `divide-y divide-border`. Sin borde ni fondo por fila; lo que las
  separa es el aire.
- **Cifras.** `Cifras`/`Ficha` (`components/ficha.tsx`): el número en mono
  (`.cifra`) y la etiqueta al lado, siempre al cuerpo del texto.
- **Sin tics de plantilla.** Nada de versalitas espaciadas
  (`text-[10px] tracking-widest uppercase`), ordinales ni cotas: un rótulo es
  texto normal, muted o en peso medio.
- **Blanco y negro.** No hay color de marca (`--brand` apunta al foreground). El
  color lo ponen solo los contenidos ajenos: logos de proyecto, avatares de HTB,
  fotos y wallpapers, que van a color y no en escala de grises.
- **Esquinas blandas.** Escala progresiva sobre `--radius`: teselas `rounded-[9px]`,
  tarjetas de rejilla `rounded-2xl`, piezas grandes `rounded-3xl`.
- **Movimiento.** Solo `.entra` (CSS, escalonado con `--d`). No hay animaciones
  de scroll ni efectos magnéticos; se retiraron a propósito.

### Navegación

**No hay barra de navegación en ninguna página**, ni fija ni al principio. La
portada nunca la tuvo —su bloque de identidad hace de cabecera y se va con el
scroll— y las secciones hacen lo mismo con `Rastro` (`components/rastro.tsx`):

```
▲ Alejandro Bolado / Cybersec
Máquinas  Writeups  Manual │ Visuals
```

- Dos líneas de texto corrido, sin fondo, sin filete y sin `sticky`. Va dentro
  del contenedor de cada página (no en el layout) para medir lo mismo que el
  texto que viene detrás.
- La primera línea es el **rastro**: nombre (→ portada) y sección (→ raíz de la
  sección). Como ya dice dónde estás, las páginas de dentro no llevan miga de
  pan: ni el writeup ni la página de manual la tienen.
- La segunda son las páginas de la sección y, tras un filete, la otra mitad del
  sitio: el único salto lateral, siempre en el mismo sitio.
- El conmutador de tema flota abajo a la derecha, como en la portada.
- Las secciones y sus páginas se declaran en `lib/navegacion.ts`, que alimenta
  también los pies.

Si vuelve a aparecer un `<header sticky>` en cualquier parte del sitio, está mal.
