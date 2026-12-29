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

## Clientes: la entrega privada, vinculada a Drive

Cada cliente tiene un apartado privado en `/clientes/<slug>` que enseña una
carpeta de Drive como galería de entrega: fotos, vídeos y documentos, con su
descarga. Es la tercera pata del sitio, pero no sale en ningún menú.

**Drive es el registro.** No hay nada de esto en el repo:

- **Alta de un cliente**: crear su carpeta dentro de `Clientes/`. El slug se
  deriva de su id (`lib/enlaces.ts`), así que el enlace existe al instante, sin
  commit y sin desplegar.
- **Alta de una sesión**: crear una subcarpeta. Anidan sin límite.
- **La entradilla**: la descripción de la carpeta en Drive ("Detalles →
  Descripción").
- **Baja**: sacar la carpeta de `Clientes/`. El enlace deja de abrir.

```bash
pnpm enlaces            # todos los clientes con su URL, sacados de Drive
pnpm enlaces ejemplo    # solo los que coincidan
```

La CLI importa `lib/drive.ts` y `lib/enlaces.ts` tal cual (Node 24 ejecuta
TypeScript) para calcular el slug con el mismo código que la web. Si lo
duplicara, un carácter de diferencia imprimiría enlaces muertos.

Reglas que conviene no romper:

- **El enlace es la única llave**, y sale de `CLIENTES_SECRETO`. Cambiar ese
  secreto cambia todos los enlaces repartidos. `robots.ts` mantiene `/clientes`
  fuera de los buscadores y el layout manda `noindex`.
- **Drive no se expone nunca.** El cliente no tiene cuenta de Google: los
  archivos salen de `/clientes/<slug>/archivo/<id>?t=<firma>`, que los baja con
  la cuenta de servicio. Lo que autoriza es la **firma**, emitida al listar la
  carpeta de ese cliente; sustituye a recorrer los padres en cada petición y es
  lo que permite cachear. Sin firma válida, 404.
- **Las miniaturas se sirven `public, immutable`** para que las guarde el CDN:
  si no, cada foto de cada visita era una invocación de servidor y una descarga
  desde Google. La URL va firmada, así que el trato es el mismo que el del
  enlace: quien tiene la dirección, ve el archivo. Los originales siguen
  `private`, que son los pesados.
- **Un listado por pantalla, no uno por carpeta.** `listarVarias` pide los
  hijos de todas las carpetas en una sola consulta (`'a' in parents or ...`).
  Antes, una raíz con cinco entregas eran seis viajes a Drive y hasta veintiséis
  si había que bajar un nivel a por las portadas.
- **La frescura la da el cron**, no el `revalidate`. `/api/drive/cambios` corre
  cada minuto (`vercel.json`), pregunta a Drive si se ha tocado algo —una
  petición, un resultado— y hace `revalidateTag("drive")`. Se descartaron los
  webhooks de Drive porque obligan a verificar el dominio en Google Cloud y a
  renovar el canal cada pocas horas. El `revalidate` de 300 s sigue ahí de red
  de seguridad. **El cron por minuto requiere plan Pro de Vercel**; en Hobby
  solo corre una vez al día y la frescura la acaba dando el `revalidate`.
- **Sin credenciales, o con Drive caído, el cliente ve un aviso, no un 500.**
  Desde que Drive es también el registro, eso incluye el paso de averiguar de
  quién es el enlace: por eso `PaginaEntrega` recibe el slug y resuelve ella.
- **Va a toda pantalla, y es la única excepción a la medida del sitio.** En el
  resto manda el texto y por eso la columna no pasa de 640 ni el contenedor de
  1200; aquí el contenido es la entrega, así que las imágenes llegan al borde
  (`Pantalla`) y solo el texto conserva su medida (`Lectura`, 680), las dos en
  `components/clientes/entrega.tsx`. Si alguien vuelve a meter esto en `Ancho`,
  está deshaciendo una decisión, no arreglando una incoherencia.
- **Las fotos no se recortan.** Mampostería por columnas con el hueco reservado
  a partir de las medidas que da Drive, y el número de columnas nunca pasa del
  número de piezas. Un reel vertical metido en una tesela 4:3 se queda sin
  cabeza ni pies, y tres columnas para dos fotos las dejan enanas.
- **Las carpetas son tarjetas con portada**, no filas: una entrega se reconoce
  por su foto. La portada es el primer archivo que encuentra `conPortada`
  bajando hasta dos niveles, que es lo que hace falta con `Cliente / Sesión / Fotos`.
- **El nombre del archivo aparece al pasar por encima**, no siempre: en una
  galería de entrega, lo que tiene que verse es la foto.
- La otra licencia respecto al resto del sitio es que la segunda línea de la
  cabecera sí es miga de pan: las carpetas de Drive anidan y el camino es el
  contenido.

Las variables de entorno están explicadas una a una en `.env.example`. Con
`CLIENTES_DEMO=1` aparece `/clientes/demo-bolado-visuals`, un cliente de ejemplo
que tira de `public/` y no toca Drive (`lib/clientes-demo.ts`).

## Estructura y estética

Las tres partes del sitio —portada, `/cybersec` y `/visuals`— se construyen con
las mismas piezas. Si una página nueva no las usa, desentona.

- **Medida.** Columna de 640px, cuerpo de 17px, interlínea 1.65 (`Columna` en
  `components/pagina.tsx`). Las páginas con rejilla (máquinas, writeups,
  galerías) usan `Ancho` (1200px) pero su cabecera y su texto siguen midiendo
  640 con `Cabecera` y `Medida`: se ensancha la rejilla, nunca el texto. La
  única excepción es `/clientes`, que va a pantalla completa por lo que se
  explica arriba.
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
  también los pies. `/clientes` no está ahí a propósito: es privado y no debe
  aparecer en ninguna cabecera ni en ningún pie; su navegación es
  `components/clientes/cabecera.tsx`.

Si vuelve a aparecer un `<header sticky>` en cualquier parte del sitio, está mal.
