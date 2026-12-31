<div align="center">
  <img src="marca/logo/icono.svg" alt="Serapeo" width="96">
  <h1>Serapeo</h1>
  <p><strong>Behalte das Original.</strong></p>
  <p>Eine Chrome-Erweiterung, die das Originalfoto, -GIF, -video oder -dokument hinter der geöffneten Seite speichert, einzeln oder alle zusammen in einem ZIP. Kein Konto, kein eigener Server und keine Analytics.</p>

  <p>
    <a href="https://github.com/eyverode/serapeo/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/serapeo?style=flat-square&color=1735e6" alt="Neueste Version"></a>
    <img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Brave-333?style=flat-square" alt="Plattformen">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/serapeo?style=flat-square&color=333" alt="Lizenz: MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/serapeo/">Website</a> ·
    <a href="https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip">Download</a> ·
    <a href="#funktionen">Funktionen</a> ·
    <a href="#installation">Installation</a> ·
    <a href="#verwendung">Verwendung</a> ·
    <a href="#aus-dem-quellcode-bauen">Aus dem Quellcode bauen</a> ·
    <a href="https://github.com/eyverode/serapeo/issues">Issues</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · Deutsch · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.png" alt="Serapeo" width="100%">
</p>

## Warum Serapeo

Seiten zeigen von einem Foto meist eine verkleinerte Kopie, und gestreamte Videos haben keine Datei zum Speichern. Serapeo fordert das Original an, zeigt alles auf der Seite in einer Leiste und lädt herunter, was du ankreuzt.

| | Serapeo | Rechtsklick und speichern | yt-dlp allein |
| --- | --- | --- | --- |
| Originalfoto, wenn die Seite eine verkleinerte Kopie zeigt | **Ja** | Nein, es wird die Kopie gespeichert | Für Video gemacht |
| Alles auf einer Seite, in einem ZIP | **Ja** | Eine Datei nach der anderen | Nein |
| Dokumente aus Scribd, Google Docs, Drive oder SlideShare | **Ja** | Nein | Nein |
| Gestreamtes Video (HLS und DASH) | **Ja** | Nein | Ja |
| Ein Profil nach Aufrufen oder Likes sortieren | **Ja** | Nein | Nur Filter |
| Wie du es benutzt | Eine Leiste neben der Seite | Ein Menü an jeder Datei | Befehle im Terminal |

<sub>Serapeo ersetzt yt-dlp nicht: Es ist die Engine, die es für Video nutzt. In einem echten Durchlauf kamen zehn Originale von Wikimedia Commons, 122 MB, in einem ZIP an.</sub>

## Inhaltsverzeichnis

- [Warum Serapeo](#warum-serapeo)
- [Funktionen](#funktionen)
- [Demo](#demo)
- [Screenshots](#screenshots)
- [Gespeichertes](#gespeichertes)
- [Installation](#installation)
- [Verwendung](#verwendung)
- [Aus dem Quellcode bauen](#aus-dem-quellcode-bauen)
- [Marke](#marke)
- [Hinweise](#hinweise)
- [Mitwirken](#mitwirken)
- [Lizenz](#lizenz)
- [Danksagungen](#danksagungen)
- [Sterne-Verlauf](#sterne-verlauf)

## Funktionen

Serapeo ist eine Chrome-Erweiterung mit einer **Seitenleiste**. Öffne sie über das Symbol oder mit `Alt+Shift+A`, und sie listet die Bilder, GIFs und Videos des aktuellen Tabs auf, **beginnend mit dem, was gerade geöffnet und sichtbar ist**. Sie lädt sie mit einem Klick herunter. Sie läuft in deinem Browser, ohne eigenen Server, ohne Konto und ohne Analytics. Die Oberfläche ist auf Spanisch.

**Finden, was du willst**
- **Auf dem Bildschirm (Standard)**: **Lo que estás viendo** („was du gerade ansiehst“) zeigt, was die Mitte der Seite einnimmt: die Vorschau eines Instagram-Reels oder -Karussells, den Fotobetrachter von Wikipedia, den YouTube-Player. Es ist schon angekreuzt. **También en pantalla** („auch auf dem Bildschirm“) listet den Rest des Sichtbaren auf.
- **Einträge**: Jede Kachel zeigt durchgestrichen, was die Seite angezeigt hat, und dahinter das Original mit seiner Größe: ~~330×385~~ **2369×2762**. Der Rasterknopf schaltet auf große Vorschaubilder um.
- **Die ganze Seite** (*Cargar más → Toda la página*): Serapeo scrollt für dich bis zum Ende oder merkt sich, was beim Scrollen vorbeizieht, auch wenn die Website es wieder von der Seite entfernt. **Descargar** speichert dann alles.
- **Reels, Shorts und Videos** (*Cargar más*): Lade auf einem Profil, in seinem Reels-Tab oder im Reels-Feed der Website die neuesten 50, 100, 200 oder 500 oder die ganze Seite. Sortiere dann nach Aufrufen, Likes, Datum oder Länge und behalte mit *Duración* nur einen Bereich. Auf Instagram, TikTok, YouTube, X, Facebook, Threads und Pinterest.
- **Filter**: En pantalla · Todo (alles) · Fotos · GIF · Vídeo · Documentos. **Filtrar** öffnet Sortierung, Datum, Aufrufe, Länge und je einen Knopf pro auf der Seite gefundenem Format (JPG, PNG, WebP, SVG, MP4…). Wähle eines oder mehrere. Verborgene Medien erscheinen nur unter *Todo*. Jeder Tab zeigt, wie viele es sind.
- **Sortierung** (*Orden*): nach den meisten Aufrufen, Likes, Kommentaren, Shares oder Speicherungen, über den üblichen Werten des Autors, neueste, älteste oder größte. **Fecha** behält einen Zeitraum. Wählbar sind nur Sortierungen, für die die Seite Daten hat. Ist eine Sortierung aktiv, werden die Dateien nach Position nummeriert.
- **Große Vorschau**: Fahr mit der Maus über eine Kachel, hier oder in **Guardados**, um sie ganz und groß zu sehen. Führt sie zu einem Video, läuft das Video selbst, ohne Ton, mit bis zu 720p. Das geöffnete Video läuft direkt in der Leiste. Wenn eine Website das verweigert, bleibt das Vorschaubild. Seiten, die nicht die Datei selbst sind, brauchen die Engine.
- **Auswahl**: Kreuz den Kreis auf den gewünschten Kacheln an und drück **Descargar (N)**; **↓** auf einer Kachel lädt nur diese herunter. **Elegir** kreuzt mit einem Klick an, was geöffnet ist, alles, nur Videos, nur Bilder oder nichts. **Shift + Klick** auf einen weiteren Kreis macht dasselbe mit allem dazwischen. **Elegir todo** (oder `Ctrl+A`) kreuzt den ganzen Tab an, und ist nichts angekreuzt, heißt der Knopf **Descargar todo (N)**. Unter *Fotos*, *GIF* und *Documentos* wählst du, ob sie als ZIP oder einzeln ankommen.
- **Deine Auswahl**: **Ver elegidos** zeigt nur das Angekreuzte, damit du etwas entfernen kannst, **Quitar todos** leert sie und **Guardar en** legt sie in einem vorhandenen oder neuen Ordner ab, um sie später nach Thema herunterzuladen. Was du schon heruntergeladen oder gespeichert hast, trägt ein kleines Symbol, auch bei späteren Besuchen.
- **Auf der Seite finden**: Klick auf eine Kachel, und die Seite scrollt zu dieser Datei und umrahmt sie, auch wenn die Website sie schon entladen hatte. Der Pfeilknopf bringt dich zurück nach oben.
- **Aktualisieren**: Die Leiste liest von selbst neu, wenn du den Tab wechselst, wenn sich die URL ändert und wenn der Mauszeiger zur Leiste zurückkehrt. **↻** erzwingt es.
- **Tastenkürzel**: `Alt+Shift+A` (änderbar unter `chrome://extensions/shortcuts`).

**Dokumente**
- **Es weiß, welches du geöffnet hast.** Bei einer Datei in Google Docs, Sheets oder Slides, einer Drive-Datei, einem Scribd- oder SlideShare-Betrachter, Dropbox, SharePoint, arXiv, einer Datei auf GitHub oder einem PDF erscheint unten rechts auf der Seite und am Fuß der Leiste ein Knopf **Descargar**. Er weicht Cookie-Hinweisen aus, und das × blendet ihn für dieses Dokument aus.
- **Google Docs, Sheets und Slides** kommen im Format deiner Wahl: PDF, DOCX, ODT, EPUB, TXT, Markdown, RTF, XLSX, CSV, ODS oder PPTX, je nach Datei. Deine letzte Wahl wird gemerkt.
- **Drive-Ordner**: Der Tab *Documentos* listet auf, was der Ordner zeigt, und du lädst die angekreuzten Dateien zusammen in einem ZIP herunter.
- **Scribd**: alle Seiten, die der Betrachter dir zeigt, als PDF mit durchsuchbarem und kopierbarem Text, als ZIP mit Bildern oder als reiner Text. Wähle Seiten, etwa `1-5, 8`, oder nimm alle. Seiten, die die Website verdeckt, werden ausgelassen, und es sagt, wie viele.
- **SlideShare und Issuu**: jede Folie oder Seite in der größten Größe, die die Website zeigt, als PDF, PPTX oder ZIP mit Bildern. Im PPTX ist jede Folie ein Bild, ihr Text lässt sich also nicht bearbeiten.
- **Academia**: das PDF, das der Autor hochgeladen hat. Die Website verlangt, dass du angemeldet bist.
- **Jede Seite mit Links zu Dateien**: PDF, Word, Excel, PowerPoint, OpenDocument, EPUB, CSV, ZIP und mehr erscheinen unter *Documentos*. Stellt sich ein Link als Anmeldeseite heraus, wird sie nicht so gespeichert, als wäre sie das Dokument: Die Leiste sagt, welcher fehlgeschlagen ist.
- **Grenzen, die es einhält**: Hat der Besitzer in Drive das Herunterladen abgeschaltet oder verdeckt eine Website eine Seite, umgeht Serapeo das nicht. Bei SlideShare speichert es die Folien, die du ohnehin siehst, nicht die Datei des Autors.

**Herunterladen**
- **Originale**: Zeigt die Seite eine verkleinerte Kopie, etwa `photo?format=webp&w=400`, fordert Serapeo das Original (`photo`) an. Antwortet das Original nicht, lädt es die Kopie von der Seite. Die Kachel zeigt das tatsächliche Format.
- **Bilder, GIFs und direkte Videos** landen in `Downloads/Serapeo/<site>/`. Mehrere Dateien auf einmal kommen in einem einzigen ZIP an. Bei Bildern wird der größte Kandidat aus dem `srcset` genommen. Zu den GIFs zählen die mp4-Dateien, die X für seine GIFs verwendet.
- **Eine Liste von Links** (*Pegar enlaces*, das Kettensymbol): Füg so viele ein, wie du willst, von beliebigen Websites. Bis zu acht Videos werden gleichzeitig in der gewählten Qualität geladen, die übrigen warten. Doppelte Links zählen einmal, und fehlgeschlagene bleiben im Feld, damit du es erneut versuchen kannst. Auf Instagram brauchen Fotos und private Beiträge deine offene Sitzung. Auch Links zu Dokumenten gehen: Scribd, SlideShare, Issuu, Academia, Google Docs, Drive und arXiv.
- **Videos** von jeder Website, soziales Netzwerk oder nicht, gehen an die mitgelieferte Engine (yt-dlp + ffmpeg), die der Browser selbst startet und beendet: direkte Dateien, HLS- und DASH-Streams, von anderen Websites eingebettete Player und Seiten von YouTube, Instagram, TikTok, X, Facebook, Vimeo, Twitch, Reddit, Pinterest, Threads, Dailymotion und allem anderen, was yt-dlp kennt. Jedes Video wird in bis zu 16 parallelen Teilen geladen, aufgeteilt, wenn mehrere Videos gleichzeitig laden (höchstens acht), und am Ende zusammengefügt. Die Engine liest das geöffnete und die angekreuzten Videos vorab, sodass **Descargar** sofort loslegt. **Instagram** geht ohne Anmeldung bis 1080p; was die Engine nicht lesen kann, kommt aus der in deinem Browser offenen Sitzung.
- **Qualität** (*Calidad*): standardmäßig *Máxima*, das Beste, was die Website hat. Eine Obergrenze von 4K bis 360p ist kleiner und schneller geladen. Sie wird gemerkt. Bietet die Website AV1 an, nutzt eine Obergrenze diesen Codec: gleiche Auflösung, etwa die halbe Größe oder weniger. *Máxima* bevorzugt H.264, das auch auf älteren Geräten läuft.
- **Nur Audio** (*Solo audio*): Hat das geöffnete Video Ton, speichert ein zweiter Knopf nur das Audio, unverändert kopiert (meist M4A), ohne das Bild herunterzuladen, sofern die Website beides getrennt ausliefert. Wähle *Solo audio* im Qualitätsmenü, um dasselbe mit mehreren Videos oder eingefügten Links zu tun.
- **Vorabladen** (standardmäßig an; in der Ausgabe für den Chrome Web Store aus): Bei offener Leiste lädt die Engine das geöffnete Video schon herunter, über wenige Verbindungen, damit die Seite weiterspielt. Ein Klick auf **Descargar** wartet nur noch auf den Rest. Der Vorabdownload wird verworfen, wenn du ein anderes Video öffnest, etwas anderes herunterlädst oder die Leiste schließt, und er stoppt bei 400 MB, wenn niemand danach fragt. Er verbraucht Datenvolumen, auch wenn du das Video am Ende nicht speicherst; abschalten kannst du ihn unter *Ajustes → Velocidad*.

**Ganze Seiten und Websites**
- **Aufnahme** (*Capturar*): die geöffnete Seite von oben bis unten als PNG, JPG oder PDF, auch wenn sie in einem Kasten scrollt.
- **Eine ganze Website** (*Sitio entero, con sus archivos*): Gib ihm eine Adresse, und Serapeo öffnet bis zu 50 ihrer Seiten in einem Fenster, scrollt jede durch und speichert pro Seite ein ZIP: vollständige Aufnahme, Originalbilder und -videos nach Abschnitten sortiert, Schriften, Code und ein Verzeichnis, woher jede Datei stammt. Scrollgesteuerte Szenen werden zerlegt: zwölf Haltepunkte, was sich an jedem bewegt, vollständige Bildsequenzen und eine Seite, die sie abspielt.

**Ordner und Namen**
- **Ein Ordner pro Autor** (standardmäßig an): Was von einem Profil oder Kanal kommt, landet in einem eigenen Unterordner, etwa `Downloads/Serapeo/instagram.com/ana/`. Ein ZIP mit mehreren Autoren enthält für jeden einen Ordner. Abschaltbar unter *Ajustes → Carpetas*.
- **Dateinamen**: ZIPs und Aufnahmen werden nach der Seitenadresse benannt oder nach dem Fenstertitel (*Ajustes*).
- **18+-Websites blockieren** (standardmäßig aus): Mit *Ajustes → Contenido* zeigt und lädt Serapeo auf Seiten für Erwachsene nichts. Es richtet sich nach der Adresse und nach der Kennzeichnung, die solche Seiten für Jugendschutzfilter tragen.

## Demo

https://github.com/user-attachments/assets/07dac7c2-fdaa-4313-870c-8a2f9e2364b3

<sub>26 Sekunden, auf Englisch. Startet stumm: Ton einschalten. Mit Untertiteln in neun Sprachen auf [der Website](https://eyver.top/serapeo/#pelicula).</sub>

## Screenshots

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/imagenes/pantallas-en.png" alt="Drei echte Fälle: das geöffnete Foto auf Wikipedia mit seinem Original, ein nach Aufrufen sortierter YouTube-Kanal und ein auf Scribd geöffnetes Dokument" width="100%"><br><sub>Drei echte Fälle: das geöffnete Foto auf Wikipedia mit seinem Original, ein nach Aufrufen sortierter YouTube-Kanal und ein auf Scribd geöffnetes Dokument</sub></td>
  </tr>
  <tr>
    <td width="30%" valign="top"><img src="docs/imagenes/demo.gif" alt="Die Serapeo-Leiste auf einer Galerie von Wikimedia Commons: filtert nach JPG, wählt zehn aus und speichert sie in einem ZIP" width="100%"><br><sub>Echte Aufnahme: zehn Originale von Wikimedia Commons, 122 MB, in einem ZIP.</sub></td>
    <td width="70%" valign="top"><img src="docs/imagenes/portada-en.png" alt="Serapeo: behalte das Original. Die Leiste mit einem auf Scribd geöffneten Dokument und einem Foto, dessen Kopie durchgestrichen ist" width="100%"><br><sub>Serapeo: behalte das Original. Die Leiste mit einem auf Scribd geöffneten Dokument und einem Foto, dessen Kopie durchgestrichen ist</sub></td>
  </tr>
</table>

## Gespeichertes

Fahr mit der Maus über ein Bild, GIF, Video oder Audio, um es in einem benannten Ordner als Lesezeichen abzulegen, sein Audio in eine nach dem Medium benannte TXT-Datei zu transkribieren oder es herunterzuladen. Bei Videos wählst du zwischen Original und MP3-Audio. Öffne in der Seitenleiste **Guardados** (Gespeichertes), um Ordner anzulegen, Gespeichertes zu durchsuchen und die Dateien anzuzeigen. Markiere Text, mach einen Rechtsklick und wähle **Guardar selección en Serapeo**, um ihn im aktiven Ordner zu speichern.

Der Einstellungsknopf in der Leiste steuert die Symbole über der Seite: **auf jeder Seite**, **nur auf Profilen**, die Voreinstellung (das Konto und seine Reels-, Video- oder Foto-Tabs auf Instagram, TikTok, YouTube, X, Facebook, Threads und Pinterest), oder **nirgends**. Speichern, Transkribieren und Herunterladen lassen sich auch einzeln abschalten. Offene Tabs übernehmen die Änderung ohne Neuladen.

Guardados bewahrt Lesezeichen und markierten Text auf. Transkripte und Downloads daraus liegen unter `Downloads/Serapeo/Biblioteca`. Der Dateimanager öffnet sich, wenn Downloads fertig sind. Die Engine wandelt lokal in MP3 um und transkribiert lokal. Jedes Modell wird bei der ersten Nutzung heruntergeladen. Die Verarbeitung läuft auf deinem Computer.

In **Guardados** kannst du einen ganzen Ordner auswählen, ihn herunterladen, mehrere Einträge verschieben oder entfernen oder einen Ordner löschen und seinen Inhalt woandershin verschieben. Das Entfernen von Einträgen lässt die heruntergeladenen Dateien auf der Festplatte.

Jede gespeicherte Datei behält Autor, Aufrufe, Likes, Kommentare und Veröffentlichungsdatum, wenn die Seite sie angibt, und die Seite lässt sich nach jedem davon sortieren. Füg über **Acciones** Tags und eine Notiz hinzu, oder Tags für eine ganze Auswahl, und filtere nach Tag.

**Exportar a CSV** schreibt, was auf dem Bildschirm ist, oder die Auswahl in eine Tabelle für Excel oder Google Sheets. **Hacer copia** schreibt alles Gespeicherte samt Vorschauen in ein ZIP in `Downloads/Serapeo`; **Restaurar copia** holt es zurück und lässt unangetastet, was du schon hast. Das Entfernen der Erweiterung löscht das Gespeicherte, mach also vorher eine Kopie.

### Ein Profil untersuchen

- **Vistas** behält nur, was eine Zahl von Aufrufen übersteigt, eine aus der Liste oder deine eigene, oder was 2-, 3- oder 10-mal besser läuft als für dieses Konto üblich.
- **Seguir** merkt sich ein Profil. Wenn du wiederkommst, zeigt **Solo nuevas** nur, was seit deinem letzten Besuch veröffentlicht wurde. Die Profile, denen du folgst, sind in Guardados aufgelistet.
- **Transcribir** in Guardados geht die ausgewählten Videos eines nach dem anderen durch und speichert den Text bei jedem, sodass die Suche findet, was gesagt wird.
- **Comparar ganchos** listet auf, was diese Videos in den ersten drei Sekunden sagen, nach Aufrufen sortiert.

Auf YouTube bietet der Sprachknopf die Untertitel des Erstellers, automatische Untertitel und verfügbare Übersetzungen. Exportiere TXT oder SRT, ohne das Video herunterzuladen. Die lokale Transkription bietet einen schnellen Modus (Whisper Tiny) und einen genaueren (Whisper Base).

## Installation

<details open>
<summary><b>Chrome, Edge, Brave und Chromium</b></summary>

1. Lade [**serapeo.zip**](https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip) herunter, immer die neueste Version, und entpacke es in einen Ordner, den du behältst (oder klone dieses Repository).
2. Öffne `chrome://extensions` und schalte den **Entwicklermodus** ein.
3. **Entpackte Erweiterung laden** → wähle den entpackten Ordner (`extension/`, wenn du geklont hast).
4. Von selbst öffnet sich ein Tab, in dem das Installationsprogramm der Engine schon heruntergeladen ist. Führ es einmal aus: Unter Linux und macOS fügst du den angezeigten Befehl ein, unter Windows machst du einen Doppelklick. Das dauert etwa eine Minute, und die Erweiterung macht von selbst weiter.
5. Klick auf das Serapeo-Symbol oder drück `Alt+Shift+A`, um die Leiste zu öffnen.

</details>

<details>
<summary><b>Umstieg von Copal oder Keepit</b></summary>

Du kommst von Copal oder Keepit, den früheren Namen? Lade den neuen Ordner. Er behält dieselbe ID, also ersetzt Chrome den alten, und dein Gespeichertes und deine Einstellungen bleiben. Neue Downloads gehen nach `Downloads/Serapeo/`; die alten Ordner bleiben, wo sie sind. Lade die bereits offenen Tabs neu.

</details>

<details>
<summary><b>Die Video-Engine neu installieren</b></summary>

So installierst du die Engine neu: *Ajustes → Motor de vídeo → Instalar o reparar*, oder `sh motor/instalar.sh` (unter Windows `motor\instalar.bat`).

</details>

Alle Versionen mit ihren jeweiligen Neuerungen stehen unter [Releases](https://github.com/eyverode/serapeo/releases). Um einen Download zu prüfen, vergleiche ihn mit `SHA256SUMS.txt`: `sha256sum --check --ignore-missing SHA256SUMS.txt`.

Zum Aktualisieren ersetze die Dateien im Ordner durch die des neuen ZIP und klick in `chrome://extensions` auf Neu laden. Was du gespeichert hast, bleibt.

## Verwendung

| Um … | Mach das |
| --- | --- |
| **das Geöffnete zu speichern** | Drück `Alt+Shift+A`. Das geöffnete Foto oder Video ist schon angekreuzt: Drück **Descargar**. |
| **das geöffnete Dokument zu speichern** | Drück den Knopf **Descargar** unten rechts auf der Seite. ▾ ändert das Format. |
| **eine ganze Seite zu speichern** | **Cargar más → Toda la página**, dann **Descargar**. |
| **alle Dokumente einer Seite zu speichern** | **Documentos**, dann **Descargar todo**. |
| **die besten Reels eines Profils zu holen** | Öffne seinen Reels-Tab, lade über **Cargar más** die neuesten 50 bis 500 und sortiere unter **Orden** nach Aufrufen. |
| **eine Liste von Links herunterzuladen** | Das Kettensymbol, **Pegar enlaces**, und füg alle ein. |
| **nur den Ton zu speichern** | **Solo audio**, neben dem Download-Knopf oder im Qualitätsmenü. |
| **eine Seite von oben bis unten aufzunehmen** | **Capturar**, als PNG, JPG oder PDF. |
| **eine ganze Website zu kopieren** | **Sitio entero, con sus archivos** und ihre Adresse. |
| **etwas für später aufzuheben** | Fahr mit der Maus darüber und leg es in einem Ordner ab. Es wartet in **Guardados**. |
| **Gesprochenes in Text zu verwandeln** | Der Sprachknopf über dem Video oder **Transcribir** in Guardados. |

Die Oberfläche ist auf Spanisch, die Namen oben sind also die, die du sehen wirst.

## Aus dem Quellcode bauen

Serapeo hat keinen Build-Schritt: Klone das Repository und lade seinen Ordner `extension` mit **Entpackte Erweiterung laden**.

```sh
git clone https://github.com/eyverode/serapeo.git
cd serapeo
node --test test/
```

In diesem Repository liegen keine Schlüssel oder Konten: Die Erweiterung hat keinen eigenen Server.

| Schicht | Wahl |
| --- | --- |
| Erweiterung | Chrome Manifest V3, reines JavaScript, ohne Framework oder Build |
| UI | Seitenleiste, reines CSS, hell und dunkel; Archivo |
| Downloads | `chrome.downloads` und eine Python-Engine (yt-dlp, ffmpeg) über Native Messaging, nach `Downloads/Serapeo/<site>/` |
| Unit-Tests | `node --test test/`, ohne Abhängigkeiten |
| End-to-End | Playwright mit der echten, in Chromium geladenen Erweiterung |

<details>
<summary><b>Tests</b></summary>

Tests der reinen Funktionen: `node --test test/`. Engine: `python test/test_motor.py`. End-to-End, mit der echten Erweiterung in Chromium und echten Downloads: `PLAYWRIGHT_DIR=<folder with playwright> node test/e2e.mjs`, `node test/e2e-documentos.mjs`, `node test/e2e-elegir.mjs` und `node test/e2e-lote.mjs`. Gegen zehn echte Websites: `PLAYWRIGHT_DIR=<folder with playwright> node test/sitios.mjs`. Screenshots: `PLAYWRIGHT_DIR=<folder with playwright> node test/capturas.mjs`. Die Bilder der README werden mit `node docs/fuente/generar.mjs` neu erzeugt.

</details>

<details>
<summary><b>So funktioniert es</b></summary>

- **Lesen**: Bei jedem Lesen injiziert `panel.js` die Dateien `medios.js` und `recolector.js` in den aktiven Tab. Der Sammler erfasst `<img>` (mit `srcset` und `<picture>`), `<video>` samt Poster, eingebettete Player, CSS-Hintergründe, Links zu Mediendateien und die Tags `og:image`/`og:video`. Er verwirft Icons und Avatare unter 64 px und doppelte URLs.
- **Was geöffnet ist**: ein sichtbarer Dialog, der die Bildschirmmitte einnimmt (Instagram-Vorschau, Lightbox), oder andernfalls der Block mit Medien in der Mitte. Darin zählt nur als sichtbar, was innerhalb seines Rahmens liegt, sodass die anderen Fotos eines Karussells außen vor bleiben. Ein Cookie-Banner zählt nicht als geöffnet.
- **Standardreihenfolge**: zuerst Geöffnetes, dann Sichtbares, dann das Größte und der Mitte Nächste. Bis zu 5.000 Einträge pro Seite.
- **Zahlen**: `cosecha.js` liest sie aus dem Text jeder Karte. Auf Instagram, Threads, TikTok, X, Facebook und Pinterest kopiert `interceptor.js` außerdem die Antworten, die die Website ohnehin angefordert hat, und stellt keine eigene Anfrage. Sie bleiben im Tab und werden gelöscht, wenn du ihn schließt.
- **Dateinamen**: aus der URL übernommen, von Sonder- und Steuerzeichen bereinigt. Nur eine Medienendung wird beibehalten (`jpg`, `png`, `gif`, `webp`, `avif`, `bmp`, `mp4`, `webm`, `mov`, `m4v`, `ogv`); alles andere, etwa `.exe`, bekommt die Endung seines Typs.
- **Streaming**: `background.js` notiert im Speicher die HLS/DASH-Listen, die jeder Tab anfordert, und die Engine lädt sie herunter, wenn yt-dlp die Website nicht kennt. Die Engine spricht über Native Messaging: kein offener Port, und nur diese Erweiterung kann sie benutzen.
- **Sicherheit**: Der Sammler verwirft URLs, die ins interne Netz zeigen (`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*` und Hosts ohne Punkt), sofern es nicht derselbe Host wie die Seite ist, sowie zu große URLs (über 8.192 Zeichen, 2 MB bei `data:`-Bildern). Eine Webseite kann Serapeo nicht dazu bringen, deinen Router oder einen Cloud-Metadatendienst anzufragen. Akzeptiert werden nur `http`-, `https`- und `data:image`-URLs.
- **Berechtigungen**:
  - `sidePanel`: die Leiste.
  - `scripting`: den Sammler in den aktiven Tab injizieren.
  - `downloads`: Dateien nach `Downloads/Serapeo/` speichern.
  - `nativeMessaging`: mit der Engine auf deinem Rechner sprechen.
  - `webRequest`: sehen, welche Videolisten die Seite anfordert. Es beobachtet nur; es ändert und blockiert nichts.
  - `storage`: diese Listen im Speicher halten, bis sich die Seite ändert oder der Browser schließt.
  - `<all_urls>` (Host-Zugriff): nötig, um den aktiven Tab bei Änderungen neu zu lesen, ohne dass du etwas anklickst. Der Preis dafür ist, dass Serapeo jede Seite lesen kann, die du besuchst, solange es installiert ist; es listet nur Medien und Videostreams auf und sendet nichts irgendwohin außer an die Engine auf deinem eigenen Rechner und, bei einem Instagram-Video, dessen Nummer an Instagram selbst. Bei offener Leiste liest die Engine die Seite des geöffneten Videos im Voraus, kontaktiert diese Website also, bevor du klickst; gespeichert wird nichts, bis du den Knopf drückst.
  - Die Berechtigung `tabs` wird nicht angefordert.

</details>

<details>
<summary><b>Dateien</b></summary>

| Datei | Was sie tut |
| --- | --- |
| `extension/manifest.json` | Manifest V3: Seitenleiste, Tastenkürzel `Alt+Shift+A` und Berechtigungen |
| `extension/background.js` | lässt das Symbol die Seitenleiste öffnen und notiert die Videolisten jedes Tabs |
| `extension/motor/` | die Video-Engine (`motor.py`) und ihr Installationsprogramm |
| `extension/instalar.html/css/js`, `extension/instalador.js`, `extension/motor-listo.js` | die Seite, die Videos freischaltet, das Installationsprogramm, das sie erzeugt, und die Prüfung, ob die Engine antwortet |
| `extension/tokens.css` | Farben, Schrift und Schatten für alle Seiten |
| `extension/panel.html/css/js` | die Leiste: Filter, Kacheln, Auswahl, Downloads und Aufrufe an die Engine |
| `extension/medios.js` | reine Funktionen: Plattformen, bestes `srcset`, Typ, Streaming, internes Netz, Sortierung und Dateinamen |
| `extension/documentos.js` | erkennt Dokumente an ihrer Adresse, kennt ihre Formate und prüft, ob das Ankommende die Datei ist |
| `extension/cosecha.js` | lebt in jeder Seite: merkt sich, was beim Scrollen geladen wird, und liest die Zahlen jeder Karte |
| `extension/interceptor.js`, `extension/cifras.js` | lesen auf sechs sozialen Netzwerken Aufrufe, Likes, Daten und Originaldateien aus den Antworten, die die Website schon erhalten hat |
| `extension/zip.js` | fügt mehrere Downloads zu einem ZIP zusammen, ohne Bibliotheken |
| `extension/captura.js`, `extension/jpeg.js`, `extension/pptx.js` | nehmen eine Seite oder die Blätter eines Betrachters auf, komprimieren sie in mehreren Threads und bauen PDF oder PPTX |
| `extension/recolector.js` | in die Seite injiziert: findet das geöffnete Medium und sammelt alle Einträge |
| `extension/fonts/` | Archivo mit seiner Lizenz |
| `extension/iconos/` | `serapeo.svg` und die PNG-Icons |
| `marca/` | Logo, Tokens, Markenrichtlinien und Video |
| `test/` | Unit-, End-to-End-, Echtseiten- und Screenshot-Skripte |
| `docs/` | die [Website](https://eyver.top/p/serapeo/), die Bilder der README (`docs/imagenes/`) und was sie erzeugt (`docs/fuente/`) |

</details>

## Marke

Das Serapeum war der Tempel in Alexandria, der eine der Bibliotheken der Stadt beherbergte. Galen berichtet, die Stadt habe die Bücher auf jedem Schiff beschlagnahmt: Das Original blieb, der Besitzer bekam die Kopie. Die Erweiterung dreht das um. Das Symbol ist ein **S** aus zwei Hälften, der Kopie und dem Original.

<p align="center">
  <img src="docs/imagenes/paleta-en.png" alt="Palette von Serapeo: Siegelblau, Tinte, Himmel, Grau, Linie, Nebel und Weiß" width="760">
</p>

- **Dateien**: [Logo und Symbol](./marca/logo) (SVG und PNG, hell, dunkel und einfarbig), [Tokens](./marca/tokens) (CSS und DTCG), [Markenrichtlinien als PDF auf Englisch](./marca/manual/serapeo-guidelines.pdf) und [Anzeigen](./docs/imagenes/anuncios) in drei Größen.
- **Farbe**: **Siegelblau** `#1735E6` für den Hauptknopf, das Ausgewählte und die Zahlen des Originals, immer mit Weiß darauf. Tinte `#0B1333`, Himmel `#A9BAFF`, Grau `#555D7A`, Linie `#E2E5EE`, Nebel `#F0F1F5` und Weiß.
- **Dunkler Modus**: Die Leiste folgt dem Browser: Hintergrund `#0A0F24`, Flächen `#121833` und `#1A2140`, Text `#EEF1FF`.
- **Schrift**: Archivo. Überschriften in 800, sehr eng gesetzt. Mitgeliefert in [`fonts/`](extension/fonts/).

## Hinweise

- Die Video-Engine wird einmal installiert, in deinem Benutzerordner, unter Linux, macOS oder Windows. Chrome erlaubt Erweiterungen nicht, Programme auszuführen, deshalb ist dieser Schritt deiner: Die Erweiterung lädt das Installationsprogramm herunter und öffnet die Seite, die ihn erklärt. Bis dahin werden Bilder und GIFs wie gewohnt geladen, und die angeforderten Videos warten. Unter Linux getestet; unter macOS und Windows noch nicht.
- DRM-geschützte Videos (Netflix, Disney+…), Livestreams und Videos, die eine Anmeldung auf der Website verlangen (außer Instagram), können nicht heruntergeladen werden. Vimeo verlangt inzwischen bei vielen Videos ein Konto.
- Das PDF aus einem Scribd-Betrachter entsteht aus dem Bild jeder Seite samt ihrem Text. Es lässt sich gut lesen und durchsuchen, ist aber nicht die Datei, die der Autor hochgeladen hat. Seiten, die eine Website ohne Bezahlung verdeckt, werden nie aufgedeckt.
- Google Docs, Drive, Scribd, SlideShare und arXiv wurden im Dezember 2026 live geprüft, ohne Anmeldung. Dropbox, SharePoint und private Drive-Dateien nicht. Issuu, Academia und die schnelleren Downloads von Scribd und SlideShare wurden nur mit simulierten Seiten getestet.
- Chrome erlaubt das Lesen mancher Seiten nicht: Einstellungen, Web Store, PDFs und die Neuer-Tab-Seite. Die Leiste sagt das.
- Serapeo kann nicht auflisten, was die Seite nie lädt: Ein Feed, der an einer Anmeldeaufforderung stoppt, endet dort. Verborgene Like-Zahlen bleiben unbekannt und stehen am Ende.
- Die Zahlen auf Instagram, TikTok, X, Facebook und Pinterest wurden mit simulierten Seiten getestet, nicht mit einem angemeldeten Konto. YouTube, Cosmos, Dribbble, Pinterest-Bilder und Wikimedia Commons wurden im Dezember 2026 live geprüft.
- Instagram gibt im Reels-Tab eines Profils nicht an, wie lang ein Reel ist: Lade zuerst den Beiträge-Tab oder sortiere dort nach Aufrufen. Endlose Seiten werden bis 200.000 px aufgenommen, und sehr hohe kommen als mehrere Bilder heraus. Kann Chrome einen Teil der Seite nicht lesen (aufwendiges Video oder 3D), läuft die Aufnahme weiter, und dieser Teil wird mit *Aquí va el scrollytelling* beschriftet.
- Eine ganze Website ist das, was jeder Besucher sieht: kein Servercode, keine Seiten hinter einem Anmeldeformular und kein DRM-Video. Das Fenster muss während der Arbeit sichtbar bleiben, weil Chrome zwei Aufnahmen pro Sekunde erlaubt. Was du herunterlädst, gehört weiterhin seinem Inhaber.
- Ein ZIP fasst bis zu 4 GB. Wähle bei größeren Mengen weniger Dateien.
- Auf Instagram lassen sich öffentliche Videos ohne Anmeldung herunterladen. Fotos und private Konten brauchen deine offene Sitzung: Ohne sie antwortet die Website mit 401. Der automatisierte Test nutzt eine simulierte Seite; die echte Website wurde mit fünf öffentlichen Reels in 1080p geprüft und kann sich ohne Vorankündigung ändern.
- Seitenleiste: Die End-to-End-Tests und Screenshots liefen mit der in Chromium geladenen Erweiterung.

## Mitwirken

Du hast eine Seite gefunden, auf der Serapeo etwas übersieht? [Eröffne ein Issue](https://github.com/eyverode/serapeo/issues) mit ihrer Adresse. Pull Requests sind willkommen; führ vorher die Unit-Tests aus. Wie das geht, steht in [Contributing](CONTRIBUTING.md). Um eine Sicherheitslücke zu melden, folge der [Sicherheitsrichtlinie](SECURITY.md): vertraulich, nie in einem Issue.

## Lizenz

Serapeo steht unter der Lizenz [MIT](LICENSE).

## Danksagungen

- [yt-dlp](https://github.com/yt-dlp/yt-dlp) und [ffmpeg](https://ffmpeg.org/) für Video. Das Installationsprogramm lädt sie herunter; sie liegen nicht in diesem Repository.
- Archivo ist eine offene Schrift ([SIL OFL](extension/fonts/OFL-archivo.txt)).
- Filmmusik: „Neon Laser Horizon“ von [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), gekürzt und mit Stimme und Effekten gemischt. Sprecherstimme mit ElevenLabs erzeugt.
- Die Glasleiste der Website nutzt `svgGlass` von Liquid Glass ([MIT](docs/licenses/liquid-glass-MIT.txt)).
- Die Screenshots sind echte Aufnahmen öffentlicher Seiten: Wikipedia (Foto eines Pfaus von Wilfredo Rodríguez, CC0), der Blender-Kanal auf YouTube und Island-Fotos von [commons.wikimedia.org](https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland) von Chmee2 (CC BY 3.0), Ira Goldstein (CC BY-SA 3.0), Jakub Hałun (CC BY 4.0), Martin Falbisoner (CC BY-SA 4.0), Roger McLassus (CC BY-SA 3.0), ThibautRe (CC BY-SA 4.0), Bar Harel (CC BY-SA 4.0), Villy Fink Isaksen (CC BY-SA 4.0). Die übrigen Fotos auf der Website und im Video sind gemeinfrei oder CC0.

## Sterne-Verlauf

<a href="https://www.star-history.com/?repos=eyverode%2Fserapeo&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
   <img alt="Sterne-Verlauf" src="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
 </picture>
</a>
