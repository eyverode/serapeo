<div align="center">
  <img src="marca/logo/icono.svg" alt="Serapeo" width="96">
  <h1>Serapeo</h1>
  <p><strong>Keep the original.</strong></p>
  <p>A Chrome extension that saves the original photo, GIF, video or document behind the page you have open, one by one or all together in a ZIP. No account, no server of its own and no analytics.</p>

  <p>
    <a href="https://github.com/eyverode/serapeo/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/serapeo?style=flat-square&color=1735e6" alt="Latest release"></a>
    <img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Brave-333?style=flat-square" alt="Platforms">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/serapeo?style=flat-square&color=333" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/serapeo/">Website</a> ·
    <a href="https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip">Download</a> ·
    <a href="#features">Features</a> ·
    <a href="#installation">Installation</a> ·
    <a href="#usage">Usage</a> ·
    <a href="#building-from-source">Building from source</a> ·
    <a href="https://github.com/eyverode/serapeo/issues">Issues</a>
  </p>

  <p><sub>English · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.png" alt="Serapeo" width="100%">
</p>

## Why Serapeo

Pages usually show a reduced copy of a photo, and streamed videos have no file to save. Serapeo asks for the original, puts everything on the page in one panel and downloads what you tick.

| | Serapeo | Right-click and save | yt-dlp on its own |
| --- | --- | --- | --- |
| Original photo when the page shows a reduced copy | **Yes** | No, it saves the copy | Made for video |
| Everything on a page, in one ZIP | **Yes** | One file at a time | No |
| Documents from Scribd, Google Docs, Drive or SlideShare | **Yes** | No | No |
| Streamed video (HLS and DASH) | **Yes** | No | Yes |
| Sort a profile by views or likes | **Yes** | No | Filters only |
| How you use it | A panel beside the page | A menu on each file | Commands in a terminal |

<sub>Serapeo does not replace yt-dlp: it is the engine it uses for video. In a real run, ten originals from Wikimedia Commons, 122 MB, arrived in one ZIP.</sub>

## Table of contents

- [Why Serapeo](#why-serapeo)
- [Features](#features)
- [Demo](#demo)
- [Screenshots](#screenshots)
- [Saved items](#saved-items)
- [Installation](#installation)
- [Usage](#usage)
- [Building from source](#building-from-source)
- [Brand](#brand)
- [Notes](#notes)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)
- [Star History](#star-history)

## Features

Serapeo is a Chrome extension with a **side panel**. Open it with the icon or `Alt+Shift+A` and it lists the images, GIFs and videos of the tab you are on, **starting with what is open and visible right now**. It downloads them with one click. It runs in your browser, with no server of its own, no account and no analytics. The interface is in Spanish.

**Finding what you want**
- **On screen (default)**: **Lo que estás viendo** («what you are viewing») shows what covers the centre of the page: an Instagram reel or carousel preview, Wikipedia's photo viewer, the YouTube player. It arrives already ticked. **También en pantalla** («also on screen») lists the rest of what is visible.
- **Records**: each tile says what the page was showing, struck out, and the original behind it, with its weight: ~~330×385~~ **2369×2762**. The grid button switches to large thumbnails.
- **The whole page** (*Cargar más → Toda la página*): Serapeo scrolls to the end for you, or remembers what goes by while you scroll, even when the site removes it from the page. **Descargar** then saves the lot.
- **Reels, Shorts and videos** (*Cargar más*): on a profile, on its reels tab or on the site's own reels feed, load the latest 50, 100, 200 or 500, or the whole page. Then sort by views, likes, date or length, and keep only a range with *Duración*. On Instagram, TikTok, YouTube, X, Facebook, Threads and Pinterest.
- **Filters**: En pantalla · Todo (all) · Fotos · GIF · Vídeo · Documentos. **Filtrar** opens the order, date, views, length and one button per format found on the page (JPG, PNG, WebP, SVG, MP4…). Pick one or several. Hidden media only shows up under *Todo*. Each tab says how many there are.
- **Order** (*Orden*): most views, likes, comments, shares or saves, above the author's usual figures, newest, oldest or largest. **Fecha** keeps a period. Only the orders the page has data for can be picked. With an order on, files are numbered by position.
- **Large preview**: move over a tile, here or in **Guardados**, to see it whole and large. If it leads to a video, the video itself plays, without sound, at up to 720p. The video you have open plays right in the panel. When a site refuses, the thumbnail stays. Pages other than the file itself need the engine.
- **Selection**: tick the circle on the tiles you want and press **Descargar (N)**; **↓** on a tile downloads only that one. **Elegir** ticks in one click what is open, everything, only videos, only images or nothing. **Shift + click** on another circle does the same to everything in between. **Elegir todo** (or `Ctrl+A`) ticks the whole tab, and with nothing ticked the button becomes **Descargar todo (N)**. In *Fotos*, *GIF* and *Documentos* you choose whether they arrive in a ZIP or as loose files.
- **Your selection**: **Ver elegidos** shows only what is ticked so you can remove some, **Quitar todos** clears it and **Guardar en** keeps it in a folder, existing or new, to download later by topic. What you already downloaded or saved carries a small icon, also on later visits.
- **Find it on the page**: click a tile and the page scrolls to that file and outlines it, even if the site had already unloaded it. The arrow button takes you back to the top.
- **Refresh**: the panel reads again by itself when you change tab, when the URL changes and when the pointer returns to the panel. **↻** forces it.
- **Shortcut**: `Alt+Shift+A` (change it in `chrome://extensions/shortcuts`).

**Documents**
- **It knows which one you have open.** On a Google Docs, Sheets or Slides file, a Drive file, a Scribd or SlideShare viewer, Dropbox, SharePoint, arXiv, a file on GitHub or a PDF, a **Descargar** button appears at the bottom right of the page and at the foot of the panel. It moves out of the way of cookie notices, and the × hides it for that document.
- **Google Docs, Sheets and Slides** come in the format you pick: PDF, DOCX, ODT, EPUB, TXT, Markdown, RTF, XLSX, CSV, ODS or PPTX, depending on the file. Your last choice is remembered.
- **Drive folders**: the *Documentos* tab lists what the folder shows, and you download the files you tick, together in a ZIP.
- **Scribd**: every page the viewer shows you, as a PDF with text you can search and copy, a ZIP of images or plain text. Pick pages, such as `1-5, 8`, or take them all. Pages the site covers are left out, and it says how many.
- **SlideShare and Issuu**: every slide or page at the largest size the site shows, as PDF, PPTX or a ZIP of images. In the PPTX each slide is a picture, so its text cannot be edited.
- **Academia**: the PDF its author uploaded. The site asks you to have your session open.
- **Any page with links to files**: PDF, Word, Excel, PowerPoint, OpenDocument, EPUB, CSV, ZIP and more show up in *Documentos*. If a link turns out to be a sign-in page, it is not saved as if it were the document: the panel says which one failed.
- **Limits it keeps**: if the owner turned downloads off in Drive, or a site covers a page, Serapeo does not go around it. On SlideShare it saves the slides you can already see, not the author’s file.

**Downloading**
- **Originals**: if the page shows a reduced copy, such as `photo?format=webp&w=400`, Serapeo asks for the original (`photo`). If the original does not answer, it downloads the copy on the page. The tile shows the real format.
- **Images, GIFs and direct videos** download to `Downloads/Serapeo/<site>/`. Several files at once arrive in a single ZIP. Images use the largest candidate of the `srcset`. GIFs include the mp4 files X uses for its GIFs.
- **A list of links** (*Pegar enlaces*, the chain icon): paste as many as you want, from any site. Up to eight videos download at once at the chosen quality and the rest wait their turn. Repeated links count once, and the ones that fail stay in the box so you can retry. On Instagram, photos and private posts need your session open. Links to documents work too: Scribd, SlideShare, Issuu, Academia, Google Docs, Drive and arXiv.
- **Videos** from any site, social or not, go to the bundled engine (yt-dlp + ffmpeg), which the browser starts and stops by itself: direct files, HLS and DASH streams, players embedded from another site and pages of YouTube, Instagram, TikTok, X, Facebook, Vimeo, Twitch, Reddit, Pinterest, Threads, Dailymotion and the rest yt-dlp knows. Each video downloads in up to 16 parallel parts, shared out when several videos download at once (eight at most), and is joined at the end. The engine reads the open video and the ones you tick beforehand, so **Descargar** starts right away. **Instagram** goes up to 1080p without signing in; what the engine cannot read comes from the session open in your browser.
- **Quality** (*Calidad*): *Máxima* by default, the best the site has. A limit from 4K to 360p weighs less and downloads sooner. It is remembered. When the site offers AV1, a limit uses it: same resolution, about half the size or less. *Máxima* prefers H.264, which plays on older devices too.
- **Audio only** (*Solo audio*): when the open video has sound, a second button saves just the audio, copied as it is (usually M4A) without downloading the picture whenever the site serves them apart. Pick *Solo audio* in the quality menu to do the same with several videos or pasted links.
- **Early download** (on by default; off in the Chrome Web Store edition): with the panel open, the engine already downloads the open video, over few connections so the page keeps playing. Pressing **Descargar** only waits for what is left. It is dropped if you open another video, download something else or close the panel, and it stops at 400 MB if nobody asks for it. It uses data even if you end up not saving the video; turn it off in *Ajustes → Velocidad*.

**Whole pages and sites**
- **Capture** (*Capturar*): the open page from top to bottom as PNG, JPG or PDF, also when it scrolls inside a box.
- **A whole site** (*Sitio entero, con sus archivos*): give it an address and Serapeo opens up to 50 of its pages in a window, scrolls each one and saves one ZIP per page: full capture, original images and videos sorted by section, fonts, code and an index with where each file came from. Scroll-driven scenes come apart: twelve stops, what moves at each one, complete image sequences and a page that plays them.

**Folders and names**
- **One folder per author** (on by default): what comes from a profile or a channel goes to its own subfolder, such as `Downloads/Serapeo/instagram.com/ana/`. A ZIP with several authors has one folder for each inside. Turn it off in *Ajustes → Carpetas*.
- **File names**: ZIPs and captures are named after the page address, or after the window title (*Ajustes*).
- **Block 18+ sites** (off by default): with *Ajustes → Contenido*, Serapeo shows and downloads nothing on adult pages. It goes by the address and by the label those pages carry for parental filters.

## Demo

https://github.com/user-attachments/assets/07dac7c2-fdaa-4313-870c-8a2f9e2364b3

<sub>26 seconds. It starts muted: turn the sound on. With subtitles in nine languages, on [the website](https://eyver.top/serapeo/#pelicula).</sub>

## Screenshots

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/imagenes/pantallas-en.png" alt="Three real cases: the open photo on Wikipedia with its original, a YouTube channel sorted by views and a document open on Scribd" width="100%"><br><sub>Three real cases: the open photo on Wikipedia with its original, a YouTube channel sorted by views and a document open on Scribd</sub></td>
  </tr>
  <tr>
    <td width="30%" valign="top"><img src="docs/imagenes/demo.gif" alt="The Serapeo panel on a Wikimedia Commons gallery: filters by JPG, picks ten and saves them in a ZIP" width="100%"><br><sub>Real recording: ten originals from Wikimedia Commons, 122 MB, in one ZIP.</sub></td>
    <td width="70%" valign="top"><img src="docs/imagenes/portada-en.png" alt="Serapeo: keep the original. The panel with a document open on Scribd and a photo with its copy struck out" width="100%"><br><sub>Serapeo: keep the original. The panel with a document open on Scribd and a photo with its copy struck out</sub></td>
  </tr>
</table>

## Saved items

Hover over an image, GIF, video or audio to bookmark it in a named folder, transcribe its audio to a TXT named after the media, or download it. Video downloads offer the original or MP3 audio. In the side panel, open **Guardados** (saved) to create folders, search saved items and reveal their files. Right-click selected text and choose **Guardar selección en Serapeo** to save it in the active folder.

The settings button in the panel controls the icons over the page: **on every page**, **only on profiles**, the default (the account and its reels, videos or photos tabs on Instagram, TikTok, YouTube, X, Facebook, Threads and Pinterest) or **nowhere**. You can also turn save, transcribe and download off one by one. Open tabs pick up the change without reloading.

Guardados keeps bookmarks and selected text. Transcripts and downloads from it are stored under `Downloads/Serapeo/Biblioteca`. The file manager opens when downloads finish. The engine converts to MP3 and transcribes locally. Each model downloads on first use. Processing runs on your computer.

In **Guardados**, select an entire folder, download it, move or remove several items, or delete a folder and move its contents elsewhere. Removing entries keeps downloaded files on disk.

Each saved file keeps its author, views, likes, comments and publication date when the page gives them, and the page can be ordered by any of them. Add tags and a note from **Acciones**, or tags to a whole selection, and filter by tag.

**Exportar a CSV** writes what is on screen, or the selection, to a table for Excel or Google Sheets. **Hacer copia** writes everything saved, with its previews, to a ZIP in `Downloads/Serapeo`; **Restaurar copia** brings it back and leaves alone what you already have. Removing the extension deletes what is saved, so make a copy first.

### Researching a profile

- **Vistas** keeps only what passes a number of views, one from the list or your own, or what does 2, 3 or 10 times better than normal on that account.
- **Seguir** remembers a profile. When you come back, **Solo nuevas** shows only what was published since your last visit. The profiles you follow are listed in Guardados.
- **Transcribir**, in Guardados, goes through the selected videos one by one and keeps the text with each of them, so the search finds what is said.
- **Comparar ganchos** lists what those videos say in their first three seconds, ordered by views.

On YouTube, the voice button offers creator captions, automatic captions and available translations. Export TXT or SRT without downloading the video. Local transcription offers a fast mode (Whisper Tiny) and a more accurate mode (Whisper Base).

## Installation

<details open>
<summary><b>Chrome, Edge, Brave and Chromium</b></summary>

1. Download [**serapeo.zip**](https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip), always the latest version, and unzip it in a folder you will keep (or clone this repository).
2. Open `chrome://extensions` and turn on **Developer mode**.
3. **Load unpacked** → pick the unzipped folder (`extension/` if you cloned).
4. A tab opens by itself with the engine installer already downloaded. Run it once: on Linux and macOS, paste the command it shows; on Windows, double-click. It takes about a minute and the extension carries on by itself.
5. Click the Serapeo icon or press `Alt+Shift+A` to open the panel.

</details>

<details>
<summary><b>Coming from Copal or Keepit</b></summary>

Coming from Copal or Keepit, the previous names? Load the new folder. It keeps the same ID, so Chrome replaces the old one and your saved items and settings stay. New downloads go to `Downloads/Serapeo/`; the old folders stay where they are. Reload the tabs you already had open.

</details>

<details>
<summary><b>Reinstalling the video engine</b></summary>

To reinstall the engine: *Ajustes → Motor de vídeo → Instalar o reparar*, or `sh motor/instalar.sh` (on Windows, `motor\instalar.bat`).

</details>

All the versions, with what is new in each one, are in [Releases](https://github.com/eyverode/serapeo/releases). To check a download, compare it with `SHA256SUMS.txt`: `sha256sum --check --ignore-missing SHA256SUMS.txt`.

To update, replace the files in the folder with the ones of the new ZIP and press reload in `chrome://extensions`. What you have saved stays.

## Usage

| To… | Do this |
| --- | --- |
| **Save what is open** | Press `Alt+Shift+A`. The open photo or video is already ticked: press **Descargar**. |
| **Save the document you have open** | Press the **Descargar** button at the bottom right of the page. ▾ changes the format. |
| **Save a whole page** | **Cargar más → Toda la página**, then **Descargar**. |
| **Save every document on a page** | **Documentos**, then **Descargar todo**. |
| **Get a profile's best reels** | Open its reels tab, load the latest 50 to 500 in **Cargar más** and sort by views in **Orden**. |
| **Download a list of links** | The chain icon, **Pegar enlaces**, and paste them all. |
| **Save only the sound** | **Solo audio**, next to the download button or in the quality menu. |
| **Capture a page from top to bottom** | **Capturar**, as PNG, JPG or PDF. |
| **Copy a whole site** | **Sitio entero, con sus archivos** and its address. |
| **Keep something for later** | Hover over it and bookmark it in a folder. It waits in **Guardados**. |
| **Turn speech into text** | The voice button over the video, or **Transcribir** in Guardados. |

The interface is in Spanish, so the names above are the ones you will see.

## Building from source

Serapeo has no build step: clone the repository and load its `extension` folder with **Load unpacked**.

```sh
git clone https://github.com/eyverode/serapeo.git
cd serapeo
node --test test/
```

No keys or accounts live in this repository: the extension has no server of its own.

| Layer | Choice |
| --- | --- |
| Extension | Chrome Manifest V3, plain JavaScript, no framework or build |
| UI | Side panel, plain CSS, light and dark; Archivo |
| Downloads | `chrome.downloads` and a Python engine (yt-dlp, ffmpeg) over Native Messaging, to `Downloads/Serapeo/<site>/` |
| Unit tests | `node --test test/`, no dependencies |
| End to end | Playwright with the real extension loaded in Chromium |

<details>
<summary><b>Tests</b></summary>

Tests for the pure functions: `node --test test/`. Engine: `python test/test_motor.py`. End to end, with the real extension in Chromium and real downloads: `PLAYWRIGHT_DIR=<folder with playwright> node test/e2e.mjs`, `node test/e2e-documentos.mjs`, `node test/e2e-elegir.mjs` and `node test/e2e-lote.mjs`. Against ten real sites: `PLAYWRIGHT_DIR=<folder with playwright> node test/sitios.mjs`. Screenshots: `PLAYWRIGHT_DIR=<folder with playwright> node test/capturas.mjs`. The README images are regenerated with `node docs/fuente/generar.mjs`.

</details>

<details>
<summary><b>How it works</b></summary>

- **Reading**: on each read, `panel.js` injects `medios.js` and `recolector.js` into the active tab. The collector gathers `<img>` (with `srcset` and `<picture>`), `<video>` and its poster, embedded players, CSS backgrounds, links to media files and `og:image`/`og:video` tags. It drops icons and avatars smaller than 64 px and repeated URLs.
- **What is open**: a visible dialog that covers the centre of the screen (Instagram preview, lightbox) or, failing that, the block with media at the centre. Inside it, only what is within its frame counts as visible, so the other photos of a carousel stay out. A cookie banner does not count as open.
- **Default order**: open first, then visible, then closest to the centre and largest. Up to 5,000 items per page.
- **Figures**: `cosecha.js` reads them from the text of each card. On Instagram, Threads, TikTok, X, Facebook and Pinterest, `interceptor.js` also copies the answers the site already requested, and makes no request of its own. They stay in the tab and are erased when you close it.
- **File names**: taken from the URL, cleaned of special and control characters. Only a media extension is kept (`jpg`, `png`, `gif`, `webp`, `avif`, `bmp`, `mp4`, `webm`, `mov`, `m4v`, `ogv`); anything else, such as `.exe`, gets the extension of its type.
- **Streaming**: `background.js` notes in memory the HLS/DASH lists each tab requests, and the engine downloads them when yt-dlp does not know the site. The engine talks over Native Messaging: no open port, and only this extension can use it.
- **Security**: the collector discards URLs that point to the internal network (`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*` and hosts without a dot) unless they are the same host as the page, and URLs that are too large (over 8,192 characters, 2 MB for `data:` images). A web page cannot make Serapeo request your router or a cloud metadata service. Only `http`, `https` and `data:image` URLs are accepted.
- **Permissions**:
  - `sidePanel`: the panel.
  - `scripting`: inject the collector into the active tab.
  - `downloads`: save files to `Downloads/Serapeo/`.
  - `nativeMessaging`: talk to the engine on your machine.
  - `webRequest`: see which video lists the page requests. It observes only; it changes and blocks nothing.
  - `storage`: keep those lists in memory until the page changes or the browser closes.
  - `<all_urls>` (host access): needed to read the active tab again when it changes, without you clicking anything. The trade-off is that Serapeo can read any page you visit while it is installed; it only lists media and video streams, and sends nothing anywhere except the engine on your own machine and, for an Instagram video, its number to Instagram itself. With the panel open, the engine reads the page of the open video ahead of time, so it contacts that site before you click; nothing is saved until you press the button.
  - The `tabs` permission is not requested.

</details>

<details>
<summary><b>Files</b></summary>

| File | What it does |
| --- | --- |
| `extension/manifest.json` | Manifest V3: side panel, `Alt+Shift+A` shortcut and permissions |
| `extension/background.js` | makes the icon open the side panel and notes the video lists of each tab |
| `extension/motor/` | the video engine (`motor.py`) and its installer |
| `extension/instalar.html/css/js`, `extension/instalador.js`, `extension/motor-listo.js` | the page that enables videos, the installer it builds and the check that the engine answers |
| `extension/tokens.css` | colours, type and shadows for every page |
| `extension/panel.html/css/js` | the panel: filters, tiles, selection, downloads and calls to the engine |
| `extension/medios.js` | pure functions: platforms, best `srcset`, type, streaming, internal network, order and file names |
| `extension/documentos.js` | recognises documents by their address, knows their formats and checks that what arrives is the file |
| `extension/cosecha.js` | lives in each page: remembers what loads on scroll and reads the figures of each card |
| `extension/interceptor.js`, `extension/cifras.js` | on six social networks, read views, likes, dates and original files from the answers the site already got |
| `extension/zip.js` | joins several downloads into one ZIP, with no libraries |
| `extension/captura.js`, `extension/jpeg.js`, `extension/pptx.js` | capture a page or the pages of a viewer, compress them on several threads and build the PDF or PPTX |
| `extension/recolector.js` | injected into the page: finds the open media and collects every item |
| `extension/fonts/` | Archivo, with its licence |
| `extension/iconos/` | `serapeo.svg` and the PNG icons |
| `marca/` | logo, tokens, brand guidelines and video |
| `test/` | unit, end-to-end, real-site and screenshot scripts |
| `docs/` | the [website](https://eyver.top/p/serapeo/), the README images (`docs/imagenes/`) and what generates them (`docs/fuente/`) |

</details>

## Brand

The Serapeum was the temple of Alexandria that housed one of its libraries. Galen tells that the city seized the books on every ship: the original stayed and the owner got the copy. The extension turns that around. The symbol is an **S** made of two halves, the copy and the original.

<p align="center">
  <img src="docs/imagenes/paleta-en.png" alt="Serapeo palette: Seal blue, Ink, Sky, Grey, Line, Mist and White" width="760">
</p>

- **Files**: [logo and symbol](./marca/logo) (SVG and PNG, light, dark and one ink), [tokens](./marca/tokens) (CSS and DTCG), [brand guidelines, PDF](./marca/manual/serapeo-guidelines.pdf) and [ads](./docs/imagenes/anuncios) in three sizes.
- **Colour**: **seal blue** `#1735E6` for the main button, what is selected and the figures of the original, always with white on top. Ink `#0B1333`, sky `#A9BAFF`, grey `#555D7A`, line `#E2E5EE`, mist `#F0F1F5` and white.
- **Dark mode**: the panel follows the browser: background `#0A0F24`, surfaces `#121833` and `#1A2140`, text `#EEF1FF`.
- **Type**: Archivo. Headings in 800, set very tight. Bundled in [`fonts/`](extension/fonts/).

## Notes

- The video engine is installed once, in your user folder, on Linux, macOS or Windows. Chrome does not let an extension run programs, so that step is yours: the extension downloads the installer and opens the page that explains it. Until then, images and GIFs download as usual and the videos you ask for wait. Tested on Linux; not yet on macOS or Windows.
- DRM-protected videos (Netflix, Disney+…), live broadcasts and videos that require signing in to the site (other than Instagram) cannot be downloaded. Vimeo now asks for an account on many videos.
- The PDF from a Scribd viewer is made from the image of each page plus its text. It reads and searches well, but it is not the file the author uploaded. Pages a site covers unless you pay are never uncovered.
- Google Docs, Drive, Scribd, SlideShare and arXiv were checked live, without signing in, in December 2026. Dropbox, SharePoint and private Drive files were not. Issuu, Academia and the faster Scribd and SlideShare downloads were tested with simulated pages only.
- Chrome does not allow reading some pages: settings, the Web Store, PDFs and the new tab page. The panel says so.
- Serapeo cannot list what the page never loads: a feed that stops asking for a sign-in ends there. Hidden like counts stay unknown and go last.
- Figures on Instagram, TikTok, X, Facebook and Pinterest were tested with simulated pages, not with a signed-in account. YouTube, Cosmos, Dribbble, Pinterest images and Wikimedia Commons were checked live in December 2026.
- Instagram does not say how long a reel is on a profile's reels tab: load the posts tab first, or sort by views there. Infinite pages are captured up to 200,000 px, and very tall ones come out in several images. When Chrome cannot read part of a page (heavy video or 3D), the capture goes on and that part is labelled *Aquí va el scrollytelling*.
- A whole site is what any visitor sees: no server code, no pages behind a sign-in form, and no DRM video. The window must stay in view while it works, because Chrome allows two captures per second. What you download still belongs to its owner.
- A ZIP holds up to 4 GB. Pick fewer files for larger batches.
- On Instagram, public videos download without signing in. Photos and private accounts need your open session: without it the site answers 401. The automated test uses a simulated page; the real site was checked with five public reels at 1080p and may change without notice.
- Side panel: the end-to-end tests and screenshots ran with the extension loaded in Chromium.

## Contributing

Found a page where Serapeo misses something? [Open an issue](https://github.com/eyverode/serapeo/issues) with its address. Pull requests are welcome; run the unit tests first. How to do it is in [Contributing](CONTRIBUTING.md). To report a vulnerability, follow the [security policy](SECURITY.md): in private, never in an issue.

## License

Serapeo is licensed under [MIT](LICENSE).

## Acknowledgements

- [yt-dlp](https://github.com/yt-dlp/yt-dlp) and [ffmpeg](https://ffmpeg.org/) for video. The installer downloads them; they are not in this repository.
- Archivo is an open font ([SIL OFL](extension/fonts/OFL-archivo.txt)).
- Film music: “Neon Laser Horizon” by [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), shortened and mixed with voice and sound effects. Narration made with ElevenLabs.
- The glass bar on the website uses `svgGlass` from Liquid Glass ([MIT](docs/licenses/liquid-glass-MIT.txt)).
- Screenshots are real captures of public pages: Wikipedia (photo of a peacock by Wilfredo Rodríguez, CC0), the Blender channel on YouTube and Iceland photos from [commons.wikimedia.org](https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland) by Chmee2 (CC BY 3.0), Ira Goldstein (CC BY-SA 3.0), Jakub Hałun (CC BY 4.0), Martin Falbisoner (CC BY-SA 4.0), Roger McLassus (CC BY-SA 3.0), ThibautRe (CC BY-SA 4.0), Bar Harel (CC BY-SA 4.0), Villy Fink Isaksen (CC BY-SA 4.0). The other photos on the website and in the video are in the public domain or CC0.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fserapeo&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
 </picture>
</a>
