# Chrome Web Store listing

Package: `dist/serapeo-tienda.zip` (`node tienda.mjs`). Privacy policy: https://eyver.top/serapeo/privacy/ · Website: https://eyver.top/p/serapeo/ · Category: Tools · Language: Spanish.

## Summary

The store takes it from `description` in `manifest.json`; it cannot be typed in the dashboard.

## Images

Icon: `extension/iconos/serapeo-128.png` · Screenshots: `tienda/capturas/` (1280×800) · Small promo tile: `tienda/promo-440x280.png` (both from `docs/fuente/generar.mjs`).

## Global promo video

None. The brand video (`marca/video/`) shows YouTube, which this edition excludes, so it cannot be used here.

## Description

Serapeo guarda lo que hay en la página que tienes abierta, en su mejor calidad.

LO QUE ESTÁS VIENDO
Abre el panel y ahí están las imágenes, los GIF y los vídeos de la página, con lo que tienes delante ya elegido. Descarga uno, los que marques o todos en un ZIP.

DOCUMENTOS
Reúne los PDF, Word, Excel y demás archivos enlazados en la página y los baja de un clic. Los visores de láminas se guardan en PDF, PPTX o imágenes, con las páginas que ya ves.

LA PÁGINA ENTERA
Una captura de arriba abajo en PNG, JPG o PDF, sin repetir el menú en cada tramo.

UN SITIO COMPLETO
Das una dirección y Serapeo recorre sus páginas. De cada una guarda la captura, las imágenes y los vídeos originales ordenados por secciones, las fuentes y sus escenas de scroll.

LO QUE FUNCIONA, PRIMERO
En un perfil, carga las últimas 50, 100 o todas las publicaciones y ordénalas por vistas, fecha o duración, con las cifras públicas que la página ya muestra.

GUARDADOS
Reúne archivos en carpetas, con etiquetas y notas, y busca entre ellos.

ALGUNOS VÍDEOS NECESITAN EL MOTOR
Los vídeos en streaming, los de algunas redes y la transcripción usan un programa aparte, gratuito y opcional: eyver.top/p/serapeo. Lo demás funciona sin instalar nada.

Sin cuenta, sin servidor y sin analítica: todo ocurre en tu equipo.

Guarda solo lo que sea tuyo o tengas permiso para usar. Serapeo no descarga de YouTube, no baja vídeo con DRM y no salta muros de pago ni accesos.

## Privacy tab

### Single purpose

Save what the open web page shows: its media files, a full-page picture of it, or both for the pages of a site.

### Permission justifications

- **sidePanel**: the whole interface is a side panel next to the page.
- **contextMenus**: one entry, "Guardar selección en Serapeo", which keeps the text the user has selected.
- **scripting**: runs the extension's own packaged code in the active tab to list its images and videos, load more of a feed when the user asks, and scroll the page while capturing it. No remote code is injected.
- **downloads**: writes the files the user picks to Downloads/Serapeo.
- **storage**: keeps the settings, the user's saved items and the profiles they follow, only in the browser.
- **unlimitedStorage**: saved items include copies of images and videos, which exceed the default quota.
- **webRequest**: observes the address and content type of the files a tab loads, to find the streaming playlists of a video and to list the files of a page when the user saves a whole site. It never blocks or changes a request. Playlist addresses stay in session memory and are erased when the tab closes or changes page.
- **nativeMessaging**: optional. If the user has installed the separate Serapeo engine, passes it the addresses of the video and its page, the title and the destination folder, on the same computer, to save streaming videos or transcribe them. Without the engine everything else works.
- **Host permission (all sites)**: the user can save from any site, so the packaged content scripts run on every page. They remember, in the memory of that tab, the images and videos that load while scrolling, because many sites remove them from the document, and show the save buttons over them. On Instagram, Threads, TikTok, X, Facebook and Pinterest a script also reads the responses the site itself receives, only to take the public figures, date, author and files of each post. Nothing is sent to the developer or to third parties; requests go only to the sites that hold the files.

### Remote code

No, I am not using remote code.

### Data usage

| Data type | Tick | Why |
| :-- | :-- | :-- |
| Personally identifiable information | No | |
| Health information | No | |
| Financial and payment information | No | |
| Authentication information | No | It never reads passwords or cookies; downloads use the browser's own session |
| Personal communications | No | Social network responses are filtered inside the tab and only post data is kept |
| Location | No | |
| Web history | Yes | Saved items keep the address and title of their page; followed profiles keep the date of the last visit |
| User activity | Yes | `webRequest` observes the files a tab loads (the form counts network monitoring here) |
| Website content | Yes | Images, videos, selected text, public figures and page captures |

All of it stays on the user's device. The three certifications (no sale to third parties, no use unrelated to the single purpose, no use for creditworthiness or lending) apply.

Privacy policy: https://eyver.top/serapeo/privacy/

## Distribution tab

Free of charge, no in-app purchases · Public · All regions · Mature content: no.

## Test instructions

No account needed. Open https://en.wikipedia.org/wiki/Indian_peafowl, click the Serapeo icon to open the side panel, tick some images and press "Descargar". The capture button in the same panel saves the whole page. Streaming videos need an optional separate program and are not required for review. YouTube is excluded from this edition.

## After approval

The item is https://chromewebstore.google.com/detail/liapkhpdilkdphjfdbbnbnlbhcndjicp; `extension/motor/instalar.py` already admits its ID.

`docs/chrome-web-store/` redirects to the item.
