<div align="center">
  <img src="marca/logo/icono.svg" alt="Serapeo" width="96">
  <h1>Serapeo</h1>
  <p><strong>Quédate con el original.</strong></p>
  <p>Una extensión de Chrome que guarda la foto, el GIF, el vídeo o el documento original que hay detrás de la página que tienes abierta, de uno en uno o todo junto en un ZIP. Sin cuenta, sin servidor propio y sin analítica.</p>

  <p>
    <a href="https://github.com/eyverode/serapeo/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/serapeo?style=flat-square&color=1735e6" alt="Última versión"></a>
    <img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Brave-333?style=flat-square" alt="Plataformas">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/serapeo?style=flat-square&color=333" alt="Licencia: MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/serapeo/">Web</a> ·
    <a href="https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip">Descargar</a> ·
    <a href="#funciones">Funciones</a> ·
    <a href="#instalación">Instalación</a> ·
    <a href="#uso">Uso</a> ·
    <a href="#compilar-desde-el-código">Compilar</a> ·
    <a href="https://github.com/eyverode/serapeo/issues">Problemas</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · Español · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.png" alt="Serapeo" width="100%">
</p>

## Por qué Serapeo

Las páginas suelen mostrar una copia reducida de la foto, y los vídeos en streaming no tienen un archivo que guardar. Serapeo pide el original, reúne todo lo de la página en un panel y descarga lo que marques.

| | Serapeo | Clic derecho y guardar | yt-dlp por su cuenta |
| --- | --- | --- | --- |
| La foto original cuando la página muestra una copia reducida | **Sí** | No, guarda la copia | Está hecho para vídeo |
| Todo lo de una página, en un ZIP | **Sí** | Archivo por archivo | No |
| Documentos de Scribd, Google Docs, Drive o SlideShare | **Sí** | No | No |
| Vídeo en streaming (HLS y DASH) | **Sí** | No | Sí |
| Ordenar un perfil por vistas o me gusta | **Sí** | No | Solo filtra |
| Cómo se usa | Un panel junto a la página | Un menú en cada archivo | Órdenes en una terminal |

<sub>Serapeo no sustituye a yt-dlp: es el motor que usa para el vídeo. En una prueba real, diez originales de Wikimedia Commons, 122 MB, llegaron en un solo ZIP.</sub>

## Contenido

- [Por qué Serapeo](#por-qué-serapeo)
- [Funciones](#funciones)
- [Demo](#demo)
- [Capturas](#capturas)
- [Guardados](#guardados)
- [Instalación](#instalación)
- [Uso](#uso)
- [Compilar desde el código](#compilar-desde-el-código)
- [Marca](#marca)
- [Notas](#notas)
- [Contribuir](#contribuir)
- [Licencia](#licencia)
- [Agradecimientos](#agradecimientos)
- [Historial de estrellas](#historial-de-estrellas)

## Funciones

Serapeo es una extensión de Chrome con **panel lateral**. Se abre con el icono o con `Alt+Shift+A` y lista las imágenes, GIF y vídeos de la pestaña en la que estás, **empezando por lo que está abierto y a la vista ahora mismo**. Los descarga con un clic. Funciona en tu navegador, sin servidor propio, sin cuenta y sin analítica. La interfaz está en español.

**Encontrar lo que quieres**
- **En pantalla (por defecto)**: **Lo que estás viendo** muestra lo que tapa el centro de la página: la vista previa de un reel o carrusel de Instagram, el visor de fotos de Wikipedia, el reproductor de YouTube. Llega ya marcado. **También en pantalla** lista el resto de lo visible.
- **Fichas**: cada archivo dice qué enseñaba la página, tachado, y qué original hay detrás, con su peso: ~~330×385~~ **2369×2762**. El botón de la cuadrícula cambia a miniaturas grandes.
- **Cargar más → Toda la página**: Serapeo baja hasta el final por ti, o recuerda lo que va pasando mientras bajas tú, aunque la web lo quite del documento. Después, **Descargar** guarda el lote.
- **Reels, Shorts y vídeos** (*Cargar más*): en un perfil, en su pestaña de reels o en la sección de reels de la red, carga los últimos 50, 100, 200 o 500, o la página entera. Después ordena por vistas, likes, fecha o duración, y quédate con un tramo en *Duración*. En Instagram, TikTok, YouTube, X, Facebook, Threads y Pinterest.
- **Filtros**: En pantalla · Todo · Fotos · GIF · Vídeo · Documentos. **Filtrar** abre el orden, la fecha, las vistas, la duración y un botón por cada formato que haya en la página (JPG, PNG, WebP, SVG, MP4…). Elige uno o varios. Lo oculto solo sale en *Todo*. Cada pestaña dice cuántos hay.
- **Orden**: más vistas, likes, comentarios, compartidos o guardados, por encima de lo normal en ese autor, recientes, antiguos o más grandes. **Fecha** deja solo un periodo. Solo se pueden elegir los órdenes de los que la página da datos. Con un orden puesto, los archivos se numeran por su puesto.
- **Vista previa en grande**: pasa el cursor por una miniatura, aquí o en **Guardados**, para verla entera y en grande. Si lleva a un vídeo, se reproduce ese vídeo, sin sonido y hasta 720p. El vídeo que tienes abierto se ve en el propio panel. Si un sitio no lo permite, queda la miniatura. Cuando el enlace es una página y no el archivo, hace falta el motor.
- **Selección**: marca el círculo de las miniaturas que quieras y pulsa **Descargar (N)**; la **↓** de una miniatura baja solo esa. **Elegir** marca de un clic lo abierto, todo, solo los vídeos, solo las imágenes o nada. **Mayús + clic** en otro círculo hace lo mismo con todo lo que hay en medio. **Elegir todo** (o `Ctrl+A`) marca la pestaña entera, y sin nada marcado el botón pasa a **Descargar todo (N)**. En *Fotos*, *GIF* y *Documentos* eliges si llegan en un ZIP o sueltos.
- **Lo elegido**: **Ver elegidos** deja a la vista solo lo marcado para que quites lo que sobra, **Quitar todos** lo vacía y **Guardar en** lo lleva a una carpeta, nueva o existente, para descargarlo después por temas. Lo que ya descargaste o guardaste lleva un icono, también en otras visitas.
- **Encontrarlo en la página**: pulsa una miniatura y la página va hasta ese archivo y lo señala, aunque la web ya lo hubiera quitado. El botón de la flecha vuelve al inicio.
- **Actualizar**: el panel se relee solo al cambiar de pestaña, al cambiar la URL y cuando el ratón vuelve al panel. **↻** lo fuerza.
- **Atajo**: `Alt+Shift+A` (cámbialo en `chrome://extensions/shortcuts`).

**Documentos**
- **Reconoce el que tienes abierto.** En un archivo de Google Docs, Hojas de cálculo o Presentaciones, uno de Drive, un visor de Scribd o SlideShare, Dropbox, SharePoint, arXiv, un archivo en GitHub o un PDF, sale un botón **Descargar** abajo a la derecha de la página y al pie del panel. Se aparta de los avisos de cookies, y la × lo esconde en ese documento.
- **Google Docs, Hojas de cálculo y Presentaciones** bajan en el formato que elijas: PDF, DOCX, ODT, EPUB, TXT, Markdown, RTF, XLSX, CSV, ODS o PPTX, según el archivo. Recuerda el último.
- **Carpetas de Drive**: la pestaña *Documentos* lista lo que enseña la carpeta, y bajas los que marques, juntos en un ZIP.
- **Scribd**: cada página que el visor te enseña, en un PDF con texto que se busca y se copia, en un ZIP de imágenes o solo el texto. Elige páginas, como `1-5, 8`, o llévatelas todas. Las que el sitio tapa se quedan fuera, y dice cuántas.
- **SlideShare e Issuu**: cada lámina o página en el mayor tamaño que enseña el sitio, en PDF, PPTX o un ZIP de imágenes. En el PPTX cada lámina es una imagen: su texto no se edita.
- **Academia**: el PDF que subió su autor. El sitio pide tener la sesión abierta.
- **Cualquier página con enlaces a archivos**: PDF, Word, Excel, PowerPoint, OpenDocument, EPUB, CSV, ZIP y más salen en *Documentos*. Si un enlace resulta ser una página de inicio de sesión, no la guarda como si fuera el documento: el panel dice cuál falló.
- **Límites que respeta**: si el dueño desactivó la descarga en Drive, o un sitio tapa una página, Serapeo no se lo salta. En SlideShare guarda las láminas que ya ves, no el archivo del autor.

**Descargar**
- **Originales**: si la página enseña una copia reducida, como `foto?format=webp&w=400`, Serapeo pide el original (`foto`). Si el original no responde, baja la copia de la página. La miniatura muestra el formato real.
- **Imágenes, GIF y vídeos directos** se guardan en `Descargas/Serapeo/<sitio>/`. Varios archivos a la vez llegan en un solo ZIP. En las imágenes se usa el candidato más grande del `srcset`. Entre los GIF van los mp4 que X usa como GIF.
- **Pegar enlaces** (el icono de la cadena): pega todos los que quieras, de cualquier web. Bajan hasta ocho vídeos a la vez en la calidad elegida y el resto espera su turno. Los repetidos cuentan una vez y los que fallan se quedan en el cuadro para reintentarlos. En Instagram, las fotos y las cuentas privadas necesitan tu sesión abierta. También valen los enlaces a documentos: Scribd, SlideShare, Issuu, Academia, Google Docs, Drive y arXiv.
- **Vídeos** de cualquier web, sea o no una red social: van al motor incluido (yt-dlp + ffmpeg), que el navegador arranca y cierra solo. Sirve para archivos directos, streaming HLS y DASH, reproductores incrustados de otra web y páginas de YouTube, Instagram, TikTok, X, Facebook, Vimeo, Twitch, Reddit, Pinterest, Threads, Dailymotion y las demás que conoce yt-dlp. Cada vídeo baja en hasta 16 trozos a la vez, que se reparten cuando bajan varios (ocho como mucho), y se une al final. El motor lee por adelantado el vídeo abierto y los que marcas, así que **Descargar** empieza al momento. **Instagram** llega a 1080p sin iniciar sesión; lo que el motor no pueda leer sale de la sesión abierta en tu navegador.
- **Calidad**: *Máxima* de partida, lo mejor que tenga el sitio. Un límite, de 4K a 360p, pesa menos y baja antes. Se recuerda. Si el sitio ofrece AV1, con un límite se usa ese: la misma resolución con la mitad de peso o menos. *Máxima* prefiere H.264, que también se abre en equipos antiguos.
- **Solo audio**: si el vídeo abierto tiene sonido, un segundo botón guarda solo el audio, copiado tal cual (casi siempre M4A) y sin bajar la imagen cuando el sitio los sirve aparte. Elige *Solo audio* en el menú de calidad para hacerlo con varios vídeos o con enlaces pegados.
- **Bajar ya el vídeo abierto** (activado de serie; apagado en la edición de la Chrome Web Store): con el panel abierto, el motor va bajando el vídeo que estás viendo, con pocas conexiones para que la página siga reproduciéndolo. Al pulsar **Descargar** solo esperas lo que falte. Se tira si abres otro vídeo, descargas otra cosa o cierras el panel, y se corta a los 400 MB si nadie lo pide. Gasta datos aunque luego no guardes el vídeo; se apaga en *Ajustes → Velocidad*.

**Páginas y sitios enteros**
- **Capturar**: la página abierta de arriba abajo en PNG, JPG o PDF, también cuando se desplaza dentro de una caja.
- **Sitio entero, con sus archivos**: das una dirección y Serapeo abre hasta 50 de sus páginas en una ventana, baja cada una hasta el final y guarda un ZIP por página: captura completa, imágenes y vídeos originales por secciones, fuentes, código y un índice con el origen de cada archivo. Las escenas de scroll van aparte: doce paradas, qué se mueve en cada una, las secuencias de fotogramas completas y una página que las reproduce.

**Carpetas y nombres**
- **Una carpeta por autor** (activada de serie): lo de un perfil o un canal va a su propia subcarpeta, como `Descargas/Serapeo/instagram.com/ana/`. Un ZIP con varios autores lleva dentro una carpeta para cada uno. Se desactiva en *Ajustes → Carpetas*.
- **Nombres**: los ZIP y las capturas se llaman como la dirección de la página o como el título de la ventana (*Ajustes*).
- **Bloquear sitios +18** (apagado de serie): con *Ajustes → Contenido*, Serapeo no muestra ni descarga nada en páginas para adultos. Se guía por la dirección y por la etiqueta que esas páginas llevan para los filtros parentales.

## Demo

https://github.com/user-attachments/assets/07dac7c2-fdaa-4313-870c-8a2f9e2364b3

<sub>26 segundos, en inglés. Empieza sin sonido: actívalo. Con subtítulos en nueve idiomas, en [la web](https://eyver.top/serapeo/#pelicula).</sub>

## Capturas

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/imagenes/pantallas-en.png" alt="Tres casos reales: la foto abierta en Wikipedia con su original, un canal de YouTube por vistas y un documento abierto en Scribd" width="100%"><br><sub>Tres casos reales: la foto abierta en Wikipedia con su original, un canal de YouTube por vistas y un documento abierto en Scribd</sub></td>
  </tr>
  <tr>
    <td width="30%" valign="top"><img src="docs/imagenes/demo.gif" alt="El panel de Serapeo en una galería de Wikimedia Commons: filtra por JPG, elige diez y los guarda en un ZIP" width="100%"><br><sub>Grabación real: diez originales de Wikimedia Commons, 122 MB, en un ZIP.</sub></td>
    <td width="70%" valign="top"><img src="docs/imagenes/portada-en.png" alt="Serapeo: quédate con el original. El panel con un documento abierto en Scribd y una foto con su copia tachada" width="100%"><br><sub>Serapeo: quédate con el original. El panel con un documento abierto en Scribd y una foto con su copia tachada</sub></td>
  </tr>
</table>

## Guardados

Pasa el cursor sobre una imagen, GIF, vídeo o audio para añadir un marcador a una carpeta, transcribir el audio a un TXT con el nombre del medio o descargarlo. En vídeos puedes elegir entre el original y solo el audio en MP3. Abre **Guardados** desde el panel lateral para crear carpetas, buscar y localizar tus archivos. Para guardar texto, selecciónalo y elige **Guardar selección en Serapeo** con el clic derecho. Se guarda en la carpeta activa.

Los iconos sobre la página se controlan con el botón de ajustes del panel: **en todas las páginas**, **solo en perfiles**, que es lo que viene puesto (la cuenta y sus pestañas de reels, vídeos o fotos en Instagram, TikTok, YouTube, X, Facebook, Threads y Pinterest) o **en ninguna**. También puedes apagar por separado guardar, transcribir y descargar. El cambio llega a las pestañas abiertas sin recargar.

Guardados conserva marcadores y textos seleccionados. Las transcripciones y lo que bajes desde ahí quedan en `Descargas/Serapeo/Biblioteca`. Al terminar una descarga se abre su carpeta. El motor convierte a MP3 y transcribe. Cada modelo se descarga la primera vez que lo usas. La transcripción se ejecuta en tu equipo.

En **Guardados** puedes seleccionar toda una carpeta, descargarla, mover o quitar varias entradas y eliminar una carpeta conservando su contenido en otra. Quitar entradas conserva los archivos descargados.

Cada archivo guardado conserva su autor, vistas, likes, comentarios y fecha de publicación cuando la página los da, y puedes ordenar por cualquiera de ellos. Desde **Acciones** se añaden etiquetas y una nota; también puedes etiquetar toda una selección y filtrar por etiqueta.

**Exportar a CSV** pasa lo que ves, o la selección, a una tabla para Excel o Google Sheets. **Hacer copia** guarda todo, con sus vistas previas, en un ZIP dentro de `Descargas/Serapeo`; **Restaurar copia** lo devuelve sin tocar lo que ya tengas. Si quitas la extensión se borra lo guardado: haz antes una copia.

### Investigar un perfil

- **Vistas** deja solo lo que pasa de un número de vistas, de la lista o el que escribas, o lo que rinde 2, 3 o 10 veces lo normal en esa cuenta.
- **Seguir** recuerda un perfil. Al volver, **Solo nuevas** enseña lo publicado desde tu última visita. Los perfiles que sigues están en Guardados.
- **Transcribir**, en Guardados, recorre los vídeos elegidos uno a uno y deja el texto en cada uno: el buscador encuentra lo que se dice.
- **Comparar ganchos** pone en lista lo que dicen esos vídeos en sus tres primeros segundos, ordenados por vistas.

En YouTube, el botón de voz ofrece las pistas del creador, automáticas y las traducciones disponibles. Guarda TXT o SRT sin bajar el vídeo. La transcripción local ofrece un modo rápido (Whisper Tiny) y otro más preciso (Whisper Base).

## Instalación

<details open>
<summary><b>Chrome, Edge, Brave y Chromium</b></summary>

1. Descarga [**serapeo.zip**](https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip), siempre la última versión, y descomprímelo en una carpeta que vayas a conservar (o clona este repositorio).
2. Abre `chrome://extensions` y activa **Modo de desarrollador**.
3. **Cargar descomprimida** → elige la carpeta descomprimida (`extension/` si clonaste).
4. Se abre sola una pestaña con el instalador del motor ya descargado. Ejecútalo una vez: en Linux y macOS, pega la orden que te enseña; en Windows, doble clic. Tarda cerca de un minuto y la extensión sigue sola al terminar.
5. Pulsa el icono de Serapeo o `Alt+Shift+A` para abrir el panel.

</details>

<details>
<summary><b>Si vienes de Copal o Keepit</b></summary>

Si vienes de Copal o Keepit, los nombres anteriores: carga la carpeta nueva. Conserva el identificador, así que Chrome sustituye a la anterior y mantiene tus Guardados y tus ajustes. Las descargas nuevas van a `Descargas/Serapeo/`; las carpetas viejas se quedan donde están. Recarga las pestañas que ya tenías abiertas.

</details>

<details>
<summary><b>Reinstalar el motor de vídeo</b></summary>

Para reinstalar el motor: *Ajustes → Motor de vídeo → Instalar o reparar*, o `sh motor/instalar.sh` (en Windows, `motor\instalar.bat`).

</details>

Todas las versiones, con las novedades de cada una, están en [Releases](https://github.com/eyverode/serapeo/releases). Para comprobar una descarga, compárala con `SHA256SUMS.txt`: `sha256sum --check --ignore-missing SHA256SUMS.txt`.

Para actualizar, cambia los archivos de la carpeta por los del ZIP nuevo y pulsa recargar en `chrome://extensions`. Lo que tengas guardado se queda.

## Uso

| Para… | Haz esto |
| --- | --- |
| **Guardar lo que está abierto** | Pulsa `Alt+Shift+A`. La foto o el vídeo abierto ya está marcado: pulsa **Descargar**. |
| **Guardar el documento que tienes abierto** | Pulsa el botón **Descargar**, abajo a la derecha de la página. ▾ cambia el formato. |
| **Guardar una página entera** | **Cargar más → Toda la página** y después **Descargar**. |
| **Guardar todos los documentos de una página** | **Documentos** y después **Descargar todo**. |
| **Sacar los mejores reels de un perfil** | Abre su pestaña de reels, carga entre 50 y 500 en **Cargar más** y ordena por vistas en **Orden**. |
| **Descargar una lista de enlaces** | El icono de la cadena, **Pegar enlaces**, y pégalos todos. |
| **Guardar solo el sonido** | **Solo audio**, junto al botón de descarga o en el menú de calidad. |
| **Capturar una página de arriba abajo** | **Capturar**, en PNG, JPG o PDF. |
| **Copiar un sitio entero** | **Sitio entero, con sus archivos** y su dirección. |
| **Dejar algo para después** | Pasa el ratón por encima y guárdalo en una carpeta. Te espera en **Guardados**. |
| **Pasar la voz a texto** | El botón de voz sobre el vídeo, o **Transcribir** en Guardados. |

La interfaz está en español, así que esos son los nombres que verás.

## Compilar desde el código

Serapeo no se compila: clona el repositorio y carga su carpeta `extension` con **Cargar descomprimida**.

```sh
git clone https://github.com/eyverode/serapeo.git
cd serapeo
node --test test/
```

No hay claves ni cuentas en este repositorio: la extensión no usa servidor propio.

| Capa | Elección |
| --- | --- |
| Extensión | Chrome Manifest V3, JavaScript sin framework ni build |
| Interfaz | Panel lateral, CSS sin framework, claro y oscuro; Archivo |
| Descargas | `chrome.downloads` y un motor en Python (yt-dlp, ffmpeg) por Native Messaging, en `Descargas/Serapeo/<sitio>/` |
| Pruebas unitarias | `node --test test/`, sin dependencias |
| De punta a punta | Playwright con la extensión real cargada en Chromium |

<details>
<summary><b>Pruebas</b></summary>

Pruebas de las funciones puras: `node --test test/`. Motor: `python test/test_motor.py`. De punta a punta, con la extensión real en Chromium y descargas reales: `PLAYWRIGHT_DIR=<carpeta con playwright> node test/e2e.mjs`, `node test/e2e-documentos.mjs`, `node test/e2e-elegir.mjs` y `node test/e2e-lote.mjs`. En diez webs reales: `PLAYWRIGHT_DIR=<carpeta con playwright> node test/sitios.mjs`. Capturas: `PLAYWRIGHT_DIR=<carpeta con playwright> node test/capturas.mjs`. Las imágenes del README se regeneran con `node docs/fuente/generar.mjs`.

</details>

<details>
<summary><b>Cómo funciona</b></summary>

- **Lectura**: en cada lectura, `panel.js` inyecta `medios.js` y `recolector.js` en la pestaña activa. El recolector reúne `<img>` (con `srcset` y `<picture>`), `<video>` y su póster, reproductores incrustados, fondos CSS, enlaces a archivos de medios y las etiquetas `og:image`/`og:video`. Descarta iconos y avatares de menos de 64 px y las URL repetidas.
- **Lo abierto**: un diálogo visible que tapa el centro de la pantalla (vista previa de Instagram, lightbox) o, si no, el bloque con medios que está en el centro. Dentro de él solo cuenta como visible lo que cae en su recuadro, así que las otras fotos de un carrusel quedan fuera. Un aviso de cookies no cuenta como abierto.
- **Orden de la página**: primero lo abierto, luego lo visible, después lo más cercano al centro y lo más grande. Hasta 5.000 elementos por página.
- **Cifras**: `cosecha.js` las lee del texto de cada tarjeta. En Instagram, Threads, TikTok, X, Facebook y Pinterest, `interceptor.js` copia además las respuestas que la web ya pidió, sin hacer ninguna petición propia. Se quedan en la pestaña y se borran al cerrarla.
- **Nombres de archivo**: salen de la URL, sin caracteres especiales ni de control. Solo se respeta una extensión de medio (`jpg`, `png`, `gif`, `webp`, `avif`, `bmp`, `mp4`, `webm`, `mov`, `m4v`, `ogv`); cualquier otra, como `.exe`, recibe la extensión de su tipo.
- **Streaming**: `background.js` anota en memoria las listas HLS/DASH que pide cada pestaña, y el motor las baja cuando yt-dlp no conoce la web. El motor habla por Native Messaging: no abre ningún puerto y solo lo puede usar esta extensión.
- **Seguridad**: el recolector descarta las URL que apuntan a la red interna (`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*` y hosts sin punto) salvo que sean el mismo host de la página, y las URL enormes (más de 8.192 caracteres, 2 MB en imágenes `data:`). Una web no puede hacer que Serapeo pida cosas a tu router o a un servicio de metadatos en la nube. Solo se aceptan URL `http`, `https` y `data:image`.
- **Permisos**:
  - `sidePanel`: el panel.
  - `scripting`: inyectar el recolector en la pestaña activa.
  - `downloads`: guardar los archivos en `Descargas/Serapeo/`.
  - `nativeMessaging`: hablar con el motor de tu equipo.
  - `webRequest`: ver qué listas de vídeo pide la página. Solo observa; no cambia ni bloquea nada.
  - `storage`: guardar esas listas en memoria hasta que cambia la página o se cierra el navegador.
  - `<all_urls>` (acceso a sitios): hace falta para releer la pestaña activa cuando cambia, sin que hagas clic. El precio es que Serapeo puede leer cualquier página que visites mientras esté instalado; solo lista medios y vídeos en streaming, y no envía nada a ningún sitio salvo al motor de tu propio equipo y, para un vídeo de Instagram, su número al propio Instagram. Con el panel abierto, el motor lee por adelantado la página del vídeo abierto, así que contacta con ese sitio antes del clic; no guarda nada hasta que pulsas el botón.
  - El permiso `tabs` no se pide.

</details>

<details>
<summary><b>Archivos</b></summary>

| Archivo | Qué hace |
| --- | --- |
| `extension/manifest.json` | Manifest V3: panel lateral, atajo `Alt+Shift+A` y permisos |
| `extension/background.js` | hace que el icono abra el panel lateral y anota las listas de vídeo de cada pestaña |
| `extension/motor/` | el motor de vídeo (`motor.py`) y su instalador |
| `extension/instalar.html/css/js`, `extension/instalador.js`, `extension/motor-listo.js` | la página que activa los vídeos, el instalador que genera y la comprobación de que el motor responde |
| `extension/tokens.css` | colores, letra y sombras de todas las páginas |
| `extension/panel.html/css/js` | el panel: filtros, miniaturas, selección, descargas y llamadas al motor |
| `extension/medios.js` | funciones puras: plataformas, mejor `srcset`, tipo, streaming, red interna, orden y nombres de archivo |
| `extension/documentos.js` | reconoce los documentos por su dirección, sabe sus formatos y comprueba que lo que llega es el archivo |
| `extension/cosecha.js` | vive en cada página: recuerda lo que se carga al bajar y lee las cifras de cada tarjeta |
| `extension/interceptor.js`, `extension/cifras.js` | en seis redes, leen vistas, likes, fechas y archivos originales de las respuestas que la web ya recibió |
| `extension/zip.js` | junta varias descargas en un solo ZIP, sin librerías |
| `extension/captura.js`, `extension/jpeg.js`, `extension/pptx.js` | capturan una página o las hojas de un visor, las comprimen en varios hilos y arman el PDF o el PPTX |
| `extension/recolector.js` | se inyecta en la página: localiza lo abierto y reúne todos los medios |
| `extension/fonts/` | Archivo, con su licencia |
| `extension/iconos/` | `serapeo.svg` y los iconos PNG |
| `marca/` | logo, tokens, guía de marca y vídeo |
| `test/` | pruebas unitarias, de punta a punta, en webs reales y capturas |
| `docs/` | la [web](https://eyver.top/p/serapeo/), las imágenes del README (`docs/imagenes/`) y lo que las genera (`docs/fuente/`) |

</details>

## Marca

El Serapeo era el templo de Alejandría que guardaba una de sus bibliotecas. Cuenta Galeno que la ciudad requisaba los libros de cada barco: el original se quedaba y a su dueño le daban la copia. La extensión le da la vuelta. El símbolo es una **S** hecha de dos mitades, la copia y el original.

<p align="center">
  <img src="docs/imagenes/paleta-en.png" alt="Paleta de Serapeo: azul de sello, tinta, cielo, gris, línea, bruma y blanco" width="760">
</p>

- **Archivos**: [logo y símbolo](./marca/logo) (SVG y PNG, en claro, oscuro y una tinta), [tokens](./marca/tokens) (CSS y DTCG), [guía de marca en PDF, en inglés](./marca/manual/serapeo-guidelines.pdf) y [anuncios](./docs/imagenes/anuncios) en tres tamaños.
- **Color**: **azul de sello** `#1735E6` para el botón principal, lo elegido y las medidas del original, siempre con blanco encima. Tinta `#0B1333`, cielo `#A9BAFF`, gris `#555D7A`, línea `#E2E5EE`, bruma `#F0F1F5` y blanco.
- **Modo oscuro**: el panel sigue al navegador: fondo `#0A0F24`, superficies `#121833` y `#1A2140`, texto `#EEF1FF`.
- **Tipografía**: Archivo. Titulares en 800 y muy juntos. Incluida en [`fonts/`](extension/fonts/).

## Notas

- El motor de vídeo se instala una vez, en tu carpeta de usuario, en Linux, macOS o Windows. Chrome no deja que una extensión ejecute programas, así que ese paso lo das tú: la extensión descarga el instalador y abre la página que lo explica. Mientras falte, las imágenes y los GIF bajan igual y los vídeos que pidas esperan a que esté. Probado en Linux; en macOS y Windows, aún no.
- No se pueden bajar vídeos con DRM (Netflix, Disney+…), emisiones en directo ni vídeos que exigen iniciar sesión en el sitio (salvo Instagram). Vimeo ya pide cuenta en muchos vídeos.
- El PDF de un visor de Scribd se hace con la imagen de cada página más su texto. Se lee y se busca bien, aunque no es el archivo que subió el autor. Las páginas que un sitio tapa a quien no paga nunca se destapan.
- Google Docs, Drive, Scribd, SlideShare y arXiv se comprobaron en vivo, sin iniciar sesión, en diciembre de 2026. Dropbox, SharePoint y los archivos privados de Drive, no. Issuu, Academia y las descargas rápidas de Scribd y SlideShare solo se probaron con páginas simuladas.
- Chrome no deja leer algunas páginas: ajustes, la tienda, PDF y la pestaña nueva. El panel lo dice.
- Serapeo no puede listar lo que la página nunca carga: si un muro se corta y pide iniciar sesión, acaba ahí. Los likes ocultos no se conocen y van al final.
- Las cifras de Instagram, TikTok, X, Facebook y Pinterest se probaron con páginas simuladas, no con una cuenta abierta. YouTube, Cosmos, Dribbble, las imágenes de Pinterest y Wikimedia Commons se comprobaron en vivo en diciembre de 2026.
- Instagram no dice cuánto dura un reel en la pestaña de reels de un perfil: carga antes la de publicaciones, o ordena ahí por vistas. Las páginas sin fin se capturan hasta 200.000 px, y las muy altas salen en varias imágenes. Si Chrome no logra leer una parte (vídeo o 3D pesado), la captura sigue y esa parte lleva el rótulo «Aquí va el scrollytelling».
- Un sitio entero es lo que ve cualquier visitante: sin código del servidor, sin páginas tras un formulario de acceso y sin vídeo con DRM. La ventana debe quedar a la vista mientras trabaja, porque Chrome admite dos capturas por segundo. Lo que descargas sigue siendo de su dueño.
- Un ZIP admite hasta 4 GB. Para lotes mayores, elige menos archivos.
- En Instagram, los vídeos públicos bajan sin iniciar sesión. Las fotos y las cuentas privadas necesitan tu sesión abierta: sin ella responde 401. La prueba automática usa una página simulada; el sitio real se comprobó con cinco reels públicos a 1080p y puede cambiar sin aviso.
- Panel lateral: las pruebas de punta a punta y las capturas se hicieron con la extensión cargada en Chromium.

## Contribuir

¿Hay una página donde a Serapeo se le escapa algo? [Abre un issue](https://github.com/eyverode/serapeo/issues) con su dirección. Los pull requests son bienvenidos; pasa antes las pruebas unitarias. Cómo hacerlo está en [Contributing](CONTRIBUTING.md) (en inglés). Para avisar de una vulnerabilidad, sigue la [política de seguridad](SECURITY.md): en privado, nunca en un issue.

## Licencia

Serapeo tiene licencia [MIT](LICENSE).

## Agradecimientos

- [yt-dlp](https://github.com/yt-dlp/yt-dlp) y [ffmpeg](https://ffmpeg.org/) para el vídeo. Los descarga el instalador; no están en este repositorio.
- Archivo es una fuente abierta ([SIL OFL](extension/fonts/OFL-archivo.txt)).
- Música de la película: «Neon Laser Horizon», de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recortada y mezclada con voz y efectos. Narración hecha con ElevenLabs.
- La barra de vidrio de la web usa `svgGlass` de Liquid Glass ([MIT](docs/licenses/liquid-glass-MIT.txt)).
- Las capturas son reales, de páginas públicas: Wikipedia (foto de un pavo real de Wilfredo Rodríguez, CC0), el canal de Blender en YouTube y fotos de Islandia de [commons.wikimedia.org](https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland), de Chmee2 (CC BY 3.0), Ira Goldstein (CC BY-SA 3.0), Jakub Hałun (CC BY 4.0), Martin Falbisoner (CC BY-SA 4.0), Roger McLassus (CC BY-SA 3.0), ThibautRe (CC BY-SA 4.0), Bar Harel (CC BY-SA 4.0), Villy Fink Isaksen (CC BY-SA 4.0). Las demás fotos de la web y del vídeo son de dominio público o CC0.

## Historial de estrellas

<a href="https://www.star-history.com/?repos=eyverode%2Fserapeo&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
   <img alt="Historial de estrellas" src="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
 </picture>
</a>
