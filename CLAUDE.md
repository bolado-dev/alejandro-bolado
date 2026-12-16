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
