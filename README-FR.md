<div align="center">
  <img src="marca/logo/icono.svg" alt="Serapeo" width="96">
  <h1>Serapeo</h1>
  <p><strong>Gardez l’original.</strong></p>
  <p>Une extension Chrome qui enregistre la photo, le GIF, la vidéo ou le document d’origine derrière la page que vous avez ouverte, un par un ou tous ensemble dans un ZIP. Sans compte, sans serveur à elle et sans statistiques d’usage.</p>

  <p>
    <a href="https://github.com/eyverode/serapeo/releases/latest"><img src="https://img.shields.io/github/v/release/eyverode/serapeo?style=flat-square&color=1735e6" alt="Dernière version"></a>
    <img src="https://img.shields.io/badge/platform-Chrome%20%7C%20Edge%20%7C%20Brave-333?style=flat-square" alt="Plateformes">
    <a href="LICENSE"><img src="https://img.shields.io/github/license/eyverode/serapeo?style=flat-square&color=333" alt="Licence : MIT"></a>
  </p>

  <p>
    <a href="https://eyver.top/serapeo/">Site web</a> ·
    <a href="https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip">Télécharger</a> ·
    <a href="#fonctionnalités">Fonctionnalités</a> ·
    <a href="#installation">Installation</a> ·
    <a href="#utilisation">Utilisation</a> ·
    <a href="#compiler-depuis-les-sources">Compiler depuis les sources</a> ·
    <a href="https://github.com/eyverode/serapeo/issues">Tickets</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · français · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.png" alt="Serapeo" width="100%">
</p>

## Pourquoi Serapeo

Les pages affichent souvent une copie réduite d’une photo, et les vidéos en streaming n’ont pas de fichier à enregistrer. Serapeo demande l’original, rassemble tout ce que contient la page dans un seul panneau et télécharge ce que vous cochez.

| | Serapeo | Clic droit et enregistrer | yt-dlp seul |
| --- | --- | --- | --- |
| Photo d’origine quand la page affiche une copie réduite | **Oui** | Non, il enregistre la copie | Conçu pour la vidéo |
| Tout le contenu d’une page, dans un seul ZIP | **Oui** | Un fichier à la fois | Non |
| Documents de Scribd, Google Docs, Drive ou SlideShare | **Oui** | Non | Non |
| Vidéo en streaming (HLS et DASH) | **Oui** | Non | Oui |
| Trier un profil par vues ou par mentions J’aime | **Oui** | Non | Filtres seulement |
| Mode d’emploi | Un panneau à côté de la page | Un menu sur chaque fichier | Des commandes dans un terminal |

<sub>Serapeo ne remplace pas yt-dlp : c’est le moteur qu’il utilise pour la vidéo. Lors d’un essai réel, dix originaux de Wikimedia Commons, 122 Mo, sont arrivés dans un seul ZIP.</sub>

## Sommaire

- [Pourquoi Serapeo](#pourquoi-serapeo)
- [Fonctionnalités](#fonctionnalités)
- [Démo](#démo)
- [Captures d’écran](#captures-décran)
- [Éléments enregistrés](#éléments-enregistrés)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Compiler depuis les sources](#compiler-depuis-les-sources)
- [Marque](#marque)
- [Remarques](#remarques)
- [Contribuer](#contribuer)
- [Licence](#licence)
- [Remerciements](#remerciements)
- [Historique des étoiles](#historique-des-étoiles)

## Fonctionnalités

Serapeo est une extension Chrome avec un **panneau latéral**. Ouvrez-le avec l’icône ou `Alt+Shift+A` : il liste les images, les GIF et les vidéos de l’onglet où vous êtes, **en commençant par ce qui est ouvert et visible à l’instant**. Il les télécharge en un clic. Il fonctionne dans votre navigateur, sans serveur à lui, sans compte et sans statistiques d’usage. L’interface est en espagnol.

**Trouver ce que vous voulez**
- **À l’écran (par défaut)** : **Lo que estás viendo** (« ce que vous regardez ») montre ce qui couvre le centre de la page : un reel ou un aperçu de carrousel Instagram, la visionneuse de photos de Wikipédia, le lecteur YouTube. L’élément arrive déjà coché. **También en pantalla** (« aussi à l’écran ») liste le reste de ce qui est visible.
- **Fiches** : chaque vignette indique ce que la page affichait, barré, et l’original qui se cache derrière, avec ses dimensions : ~~330×385~~ **2369×2762**. Le bouton en forme de grille passe à de grandes miniatures.
- **La page entière** (*Cargar más → Toda la página*) : Serapeo fait défiler jusqu’au bout à votre place, ou retient ce qui passe pendant que vous faites défiler, même quand le site le retire de la page. **Descargar** enregistre alors le tout.
- **Reels, Shorts et vidéos** (*Cargar más*) : sur un profil, sur son onglet des reels ou dans le fil de reels du site, chargez les 50, 100, 200 ou 500 derniers, ou la page entière. Triez ensuite par vues, mentions J’aime, date ou durée, et ne gardez qu’un intervalle avec *Duración*. Sur Instagram, TikTok, YouTube, X, Facebook, Threads et Pinterest.
- **Filtres** : En pantalla · Todo (tout) · Fotos · GIF · Vídeo · Documentos. **Filtrar** ouvre le tri, la date, les vues, la durée et un bouton par format trouvé sur la page (JPG, PNG, WebP, SVG, MP4…). Choisissez-en un ou plusieurs. Les médias masqués n’apparaissent que sous *Todo*. Chaque onglet indique combien il y en a.
- **Tri** (*Orden*) : le plus de vues, de mentions J’aime, de commentaires, de partages ou d’enregistrements, au-dessus des chiffres habituels de l’auteur, les plus récents, les plus anciens ou les plus grands. **Fecha** garde une période. Seuls les tris pour lesquels la page fournit des données sont proposés. Avec un tri actif, les fichiers sont numérotés selon leur position.
- **Grand aperçu** : passez sur une vignette, ici ou dans **Guardados**, pour la voir entière et en grand. Si elle mène à une vidéo, c’est la vidéo qui se lit, sans le son, jusqu’en 720p. La vidéo que vous avez ouverte se lit directement dans le panneau. Quand un site refuse, la miniature reste. Les pages autres que le fichier lui-même nécessitent le moteur.
- **Sélection** : cochez le rond des vignettes voulues et cliquez sur **Descargar (N)** ; **↓** sur une vignette ne télécharge que celle-là. **Elegir** coche en un clic ce qui est ouvert, tout, seulement les vidéos, seulement les images ou rien. **Shift + clic** sur un autre rond fait de même pour tout ce qui se trouve entre les deux. **Elegir todo** (ou `Ctrl+A`) coche tout l’onglet et, si rien n’est coché, le bouton devient **Descargar todo (N)**. Dans *Fotos*, *GIF* et *Documentos*, vous choisissez un ZIP ou des fichiers séparés.
- **Votre sélection** : **Ver elegidos** n’affiche que ce qui est coché pour que vous puissiez en retirer, **Quitar todos** la vide et **Guardar en** la conserve dans un dossier, existant ou nouveau, à télécharger plus tard par thème. Ce que vous avez déjà téléchargé ou enregistré porte une petite icône, y compris lors des visites suivantes.
- **Le retrouver sur la page** : cliquez sur une vignette et la page défile jusqu’à ce fichier et l’entoure, même si le site l’avait déjà déchargé. Le bouton fléché vous ramène en haut.
- **Actualisation** : le panneau relit de lui-même quand vous changez d’onglet, quand l’URL change et quand le pointeur revient sur le panneau. **↻** force la relecture.
- **Raccourci** : `Alt+Shift+A` (modifiable dans `chrome://extensions/shortcuts`).

**Documents**
- **Il sait lequel vous avez ouvert.** Sur un fichier Google Docs, Sheets ou Slides, un fichier Drive, une visionneuse Scribd ou SlideShare, Dropbox, SharePoint, arXiv, un fichier sur GitHub ou un PDF, un bouton **Descargar** apparaît en bas à droite de la page et au pied du panneau. Il s’écarte des bandeaux de cookies, et la croix × le masque pour ce document.
- **Google Docs, Sheets et Slides** arrivent au format de votre choix : PDF, DOCX, ODT, EPUB, TXT, Markdown, RTF, XLSX, CSV, ODS ou PPTX, selon le fichier. Votre dernier choix est mémorisé.
- **Dossiers Drive** : l’onglet *Documentos* liste ce que montre le dossier, et vous téléchargez les fichiers cochés, réunis dans un ZIP.
- **Scribd** : chaque page que la visionneuse vous montre, dans un PDF au texte que vous pouvez chercher et copier, un ZIP d’images ou en texte seul. Choisissez des pages, comme `1-5, 8`, ou prenez-les toutes. Celles que le site masque sont laissées de côté, et il dit combien.
- **SlideShare et Issuu** : chaque diapositive ou page dans la plus grande taille que montre le site, en PDF, PPTX ou ZIP d’images. Dans le PPTX, chaque diapositive est une image : son texte n’est pas modifiable.
- **Academia** : le PDF envoyé par son auteur. Le site demande que votre session soit ouverte.
- **Toute page avec des liens vers des fichiers** : PDF, Word, Excel, PowerPoint, OpenDocument, EPUB, CSV, ZIP et d’autres apparaissent dans *Documentos*. Si un lien s’avère être une page de connexion, elle n’est pas enregistrée comme si c’était le document : le panneau indique lequel a échoué.
- **Les limites qu’il respecte** : si le propriétaire a désactivé les téléchargements dans Drive, ou si un site masque une page, Serapeo ne les contourne pas. Sur SlideShare, il enregistre les diapositives que vous voyez déjà, pas le fichier de l’auteur.

**Téléchargement**
- **Originaux** : si la page affiche une copie réduite, comme `photo?format=webp&w=400`, Serapeo demande l’original (`photo`). Si l’original ne répond pas, il télécharge la copie de la page. La vignette indique le format réel.
- **Les images, les GIF et les vidéos directes** sont téléchargés dans `Downloads/Serapeo/<site>/`. Plusieurs fichiers à la fois arrivent dans un seul ZIP. Pour les images, c’est le plus grand candidat du `srcset` qui est pris. Les GIF comprennent les fichiers mp4 que X utilise pour ses GIF.
- **Une liste de liens** (*Pegar enlaces*, l’icône de chaîne) : collez-en autant que vous voulez, de n’importe quel site. Jusqu’à huit vidéos se téléchargent en même temps à la qualité choisie et les autres attendent leur tour. Les liens répétés comptent une fois, et ceux qui échouent restent dans la zone de saisie pour que vous puissiez réessayer. Sur Instagram, les photos et les publications privées nécessitent que votre session soit ouverte. Les liens vers des documents fonctionnent aussi : Scribd, SlideShare, Issuu, Academia, Google Docs, Drive et arXiv.
- **Les vidéos** de n’importe quel site, réseau social ou non, vont au moteur fourni (yt-dlp + ffmpeg), que le navigateur démarre et arrête de lui-même : fichiers directs, flux HLS et DASH, lecteurs intégrés depuis un autre site et pages de YouTube, Instagram, TikTok, X, Facebook, Vimeo, Twitch, Reddit, Pinterest, Threads, Dailymotion et le reste de ce que connaît yt-dlp. Chaque vidéo se télécharge en 16 parties parallèles au maximum, réparties quand plusieurs vidéos se téléchargent en même temps (huit au plus), puis est réassemblée à la fin. Le moteur lit à l’avance la vidéo ouverte et celles que vous cochez, si bien que **Descargar** démarre aussitôt. **Instagram** monte jusqu’à 1080p sans connexion ; ce que le moteur ne peut pas lire vient de la session ouverte dans votre navigateur.
- **Qualité** (*Calidad*) : *Máxima* par défaut, la meilleure que propose le site. Un plafond, de 4K à 360p, pèse moins et se télécharge plus vite. Elle est mémorisée. Quand le site propose l’AV1, un plafond l’utilise : même résolution, environ moitié moins lourd, voire mieux. *Máxima* préfère le H.264, qui se lit aussi sur les appareils plus anciens.
- **Audio seul** (*Solo audio*) : quand la vidéo ouverte a du son, un second bouton enregistre uniquement l’audio, copié tel quel (généralement en M4A), sans télécharger l’image chaque fois que le site les sert séparément. Choisissez *Solo audio* dans le menu de qualité pour faire de même avec plusieurs vidéos ou des liens collés.
- **Téléchargement anticipé** (activé par défaut ; désactivé dans l’édition du Chrome Web Store) : avec le panneau ouvert, le moteur télécharge déjà la vidéo ouverte, sur peu de connexions pour que la page continue de la lire. Cliquer sur **Descargar** n’attend plus que le reste. Il est abandonné si vous ouvrez une autre vidéo, téléchargez autre chose ou fermez le panneau, et il s’arrête à 400 Mo si personne ne le réclame. Il consomme des données même si vous finissez par ne pas enregistrer la vidéo ; désactivez-le dans *Ajustes → Velocidad*.

**Pages et sites entiers**
- **Capture** (*Capturar*) : la page ouverte de haut en bas en PNG, JPG ou PDF, même quand elle défile à l’intérieur d’un cadre.
- **Un site entier** (*Sitio entero, con sus archivos*) : donnez-lui une adresse et Serapeo ouvre jusqu’à 50 de ses pages dans une fenêtre, les fait défiler une à une et enregistre un ZIP par page : capture complète, images et vidéos d’origine classées par section, polices, code et un index indiquant d’où vient chaque fichier. Les scènes pilotées par le défilement sont démontées : douze arrêts, ce qui bouge à chacun, les séquences d’images complètes et une page qui les rejoue.

**Dossiers et noms**
- **Un dossier par auteur** (activé par défaut) : ce qui vient d’un profil ou d’une chaîne va dans son propre sous-dossier, comme `Downloads/Serapeo/instagram.com/ana/`. Un ZIP avec plusieurs auteurs contient un dossier pour chacun. Désactivez-le dans *Ajustes → Carpetas*.
- **Noms de fichiers** : les ZIP et les captures prennent le nom de l’adresse de la page, ou du titre de la fenêtre (*Ajustes*).
- **Bloquer les sites 18+** (désactivé par défaut) : avec *Ajustes → Contenido*, Serapeo n’affiche et ne télécharge rien sur les pages pour adultes. Il se base sur l’adresse et sur l’étiquette que ces pages portent pour le contrôle parental.

## Démo

https://github.com/user-attachments/assets/07dac7c2-fdaa-4313-870c-8a2f9e2364b3

<sub>26 secondes, en anglais. La vidéo démarre sans le son : activez-le. Avec des sous-titres en neuf langues sur [le site](https://eyver.top/serapeo/#pelicula).</sub>

## Captures d’écran

<table>
  <tr>
    <td colspan="2" valign="top"><img src="docs/imagenes/pantallas-en.png" alt="Trois cas réels : la photo ouverte sur Wikipédia avec son original, une chaîne YouTube triée par vues et un document ouvert sur Scribd" width="100%"><br><sub>Trois cas réels : la photo ouverte sur Wikipédia avec son original, une chaîne YouTube triée par vues et un document ouvert sur Scribd</sub></td>
  </tr>
  <tr>
    <td width="30%" valign="top"><img src="docs/imagenes/demo.gif" alt="Le panneau de Serapeo sur une galerie Wikimedia Commons : filtre par JPG, en choisit dix et les enregistre dans un ZIP" width="100%"><br><sub>Enregistrement réel : dix originaux de Wikimedia Commons, 122 Mo, dans un seul ZIP.</sub></td>
    <td width="70%" valign="top"><img src="docs/imagenes/portada-en.png" alt="Serapeo : gardez l’original. Le panneau avec un document ouvert sur Scribd et une photo dont la copie est barrée" width="100%"><br><sub>Serapeo : gardez l’original. Le panneau avec un document ouvert sur Scribd et une photo dont la copie est barrée</sub></td>
  </tr>
</table>

## Éléments enregistrés

Passez sur une image, un GIF, une vidéo ou un audio pour l’ajouter à un dossier nommé, transcrire son audio dans un TXT portant le nom du média ou le télécharger. Le téléchargement d’une vidéo propose l’original ou l’audio en MP3. Dans le panneau latéral, ouvrez **Guardados** (enregistrés) pour créer des dossiers, chercher dans les éléments enregistrés et afficher leurs fichiers. Faites un clic droit sur du texte sélectionné et choisissez **Guardar selección en Serapeo** pour l’enregistrer dans le dossier actif.

Le bouton des réglages du panneau contrôle les icônes posées sur la page : **sur toutes les pages**, **uniquement sur les profils**, l’option par défaut (le compte et ses onglets de reels, vidéos ou photos sur Instagram, TikTok, YouTube, X, Facebook, Threads et Pinterest) ou **nulle part**. Vous pouvez aussi désactiver une à une les actions enregistrer, transcrire et télécharger. Les onglets ouverts prennent en compte le changement sans rechargement.

Guardados conserve les favoris et le texte sélectionné. Les transcriptions et les téléchargements lancés depuis là sont rangés dans `Downloads/Serapeo/Biblioteca`. Le gestionnaire de fichiers s’ouvre quand les téléchargements sont terminés. Le moteur convertit en MP3 et transcrit en local. Chaque modèle se télécharge à la première utilisation. Le traitement se fait sur votre ordinateur.

Dans **Guardados**, sélectionnez un dossier entier, téléchargez-le, déplacez ou supprimez plusieurs éléments, ou supprimez un dossier en déplaçant son contenu ailleurs. Supprimer des entrées laisse les fichiers téléchargés sur le disque.

Chaque fichier enregistré garde son auteur, ses vues, mentions J’aime, commentaires et sa date de publication quand la page les fournit, et la liste peut être triée selon chacun d’eux. Ajoutez des étiquettes et une note depuis **Acciones**, ou des étiquettes à toute une sélection, et filtrez par étiquette.

**Exportar a CSV** écrit ce qui est à l’écran, ou la sélection, dans un tableau pour Excel ou Google Sheets. **Hacer copia** écrit tout ce qui est enregistré, avec les aperçus, dans un ZIP dans `Downloads/Serapeo` ; **Restaurar copia** le restaure sans toucher à ce que vous avez déjà. Supprimer l’extension efface ce qui est enregistré : faites d’abord une copie.

### Étudier un profil

- **Vistas** ne garde que ce qui dépasse un nombre de vues, pris dans la liste ou saisi par vous, ou ce qui fait 2, 3 ou 10 fois mieux que la normale sur ce compte.
- **Seguir** mémorise un profil. À votre retour, **Solo nuevas** n’affiche que ce qui a été publié depuis votre dernière visite. Les profils que vous suivez sont listés dans Guardados.
- **Transcribir**, dans Guardados, passe les vidéos sélectionnées une à une et conserve le texte avec chacune, pour que la recherche trouve ce qui est dit.
- **Comparar ganchos** liste ce que disent ces vidéos dans leurs trois premières secondes, triées par vues.

Sur YouTube, le bouton de la voix propose les sous-titres du créateur, les sous-titres automatiques et les traductions disponibles. Exportez en TXT ou SRT sans télécharger la vidéo. La transcription locale offre un mode rapide (Whisper Tiny) et un mode plus précis (Whisper Base).

## Installation

<details open>
<summary><b>Chrome, Edge, Brave et Chromium</b></summary>

1. Téléchargez [**serapeo.zip**](https://github.com/eyverode/serapeo/releases/latest/download/serapeo.zip), toujours la dernière version, et décompressez-le dans un dossier que vous garderez (ou clonez ce dépôt).
2. Ouvrez `chrome://extensions` et activez le **Mode développeur**.
3. **Charger l’extension non empaquetée** → choisissez le dossier décompressé (`extension/` si vous avez cloné).
4. Un onglet s’ouvre tout seul avec l’installateur du moteur déjà téléchargé. Lancez-le une fois : sous Linux et macOS, collez la commande affichée ; sous Windows, double-cliquez. Cela prend environ une minute et l’extension continue d’elle-même.
5. Cliquez sur l’icône de Serapeo ou appuyez sur `Alt+Shift+A` pour ouvrir le panneau.

</details>

<details>
<summary><b>Vous venez de Copal ou Keepit</b></summary>

Vous venez de Copal ou Keepit, les anciens noms ? Chargez le nouveau dossier. Il conserve le même identifiant : Chrome remplace l’ancien, et vos éléments enregistrés et réglages restent. Les nouveaux téléchargements vont dans `Downloads/Serapeo/` ; les anciens dossiers restent où ils sont. Rechargez les onglets déjà ouverts.

</details>

<details>
<summary><b>Réinstaller le moteur vidéo</b></summary>

Pour réinstaller le moteur : *Ajustes → Motor de vídeo → Instalar o reparar*, ou `sh motor/instalar.sh` (sous Windows, `motor\instalar.bat`).

</details>

Toutes les versions, avec les nouveautés de chacune, sont dans les [Releases](https://github.com/eyverode/serapeo/releases). Pour vérifier un téléchargement, comparez-le avec `SHA256SUMS.txt` : `sha256sum --check --ignore-missing SHA256SUMS.txt`.

Pour mettre à jour, remplacez les fichiers du dossier par ceux du nouveau ZIP et cliquez sur le bouton d’actualisation dans `chrome://extensions`. Ce que vous avez enregistré reste.

## Utilisation

| Pour… | Faites ceci |
| --- | --- |
| **Enregistrer ce qui est ouvert** | Appuyez sur `Alt+Shift+A`. La photo ou la vidéo ouverte est déjà cochée : cliquez sur **Descargar**. |
| **Enregistrer le document ouvert** | Cliquez sur le bouton **Descargar** en bas à droite de la page. ▾ change le format. |
| **Enregistrer une page entière** | **Cargar más → Toda la página**, puis **Descargar**. |
| **Enregistrer tous les documents d’une page** | **Documentos**, puis **Descargar todo**. |
| **Obtenir les meilleurs reels d’un profil** | Ouvrez son onglet des reels, chargez les 50 à 500 derniers dans **Cargar más** et triez par vues dans **Orden**. |
| **Télécharger une liste de liens** | L’icône de chaîne, **Pegar enlaces**, et collez-les tous. |
| **N’enregistrer que le son** | **Solo audio**, à côté du bouton de téléchargement ou dans le menu de qualité. |
| **Capturer une page de haut en bas** | **Capturar**, en PNG, JPG ou PDF. |
| **Copier un site entier** | **Sitio entero, con sus archivos** et son adresse. |
| **Garder quelque chose pour plus tard** | Passez dessus et ajoutez-le à un dossier. Il attend dans **Guardados**. |
| **Transformer la parole en texte** | Le bouton de la voix sur la vidéo, ou **Transcribir** dans Guardados. |

L’interface est en espagnol : les noms ci-dessus sont ceux que vous verrez.

## Compiler depuis les sources

Serapeo n’a pas d’étape de compilation : clonez le dépôt et chargez son dossier `extension` avec **Charger l’extension non empaquetée**.

```sh
git clone https://github.com/eyverode/serapeo.git
cd serapeo
node --test test/
```

Aucune clé ni aucun compte ne figure dans ce dépôt : l’extension n’a pas de serveur à elle.

| Couche | Choix |
| --- | --- |
| Extension | Chrome Manifest V3, JavaScript sans framework ni build |
| Interface | Panneau latéral, CSS simple, clair et sombre ; Archivo |
| Téléchargements | `chrome.downloads` et un moteur Python (yt-dlp, ffmpeg) via Native Messaging, vers `Downloads/Serapeo/<site>/` |
| Tests unitaires | `node --test test/`, sans dépendances |
| De bout en bout | Playwright avec l’extension réelle chargée dans Chromium |

<details>
<summary><b>Tests</b></summary>

Tests des fonctions pures : `node --test test/`. Moteur : `python test/test_motor.py`. De bout en bout, avec l’extension réelle dans Chromium et de vrais téléchargements : `PLAYWRIGHT_DIR=<folder with playwright> node test/e2e.mjs`, `node test/e2e-documentos.mjs`, `node test/e2e-elegir.mjs` et `node test/e2e-lote.mjs`. Sur dix sites réels : `PLAYWRIGHT_DIR=<folder with playwright> node test/sitios.mjs`. Captures d’écran : `PLAYWRIGHT_DIR=<folder with playwright> node test/capturas.mjs`. Les images du README sont régénérées avec `node docs/fuente/generar.mjs`.

</details>

<details>
<summary><b>Fonctionnement</b></summary>

- **Lecture** : à chaque lecture, `panel.js` injecte `medios.js` et `recolector.js` dans l’onglet actif. Le collecteur rassemble les `<img>` (avec `srcset` et `<picture>`), les `<video>` et leur affiche, les lecteurs intégrés, les arrière-plans CSS, les liens vers des fichiers médias et les balises `og:image`/`og:video`. Il écarte les icônes et avatars de moins de 64 px et les URL répétées.
- **Ce qui est ouvert** : une boîte de dialogue visible qui couvre le centre de l’écran (aperçu Instagram, visionneuse) ou, à défaut, le bloc contenant un média au centre. À l’intérieur, seul ce qui est dans son cadre compte comme visible, si bien que les autres photos d’un carrousel restent dehors. Un bandeau de cookies ne compte pas comme ouvert.
- **Ordre par défaut** : d’abord l’ouvert, puis le visible, puis le plus proche du centre et le plus grand. Jusqu’à 5 000 éléments par page.
- **Chiffres** : `cosecha.js` les lit dans le texte de chaque carte. Sur Instagram, Threads, TikTok, X, Facebook et Pinterest, `interceptor.js` copie aussi les réponses que le site a déjà demandées, sans faire aucune requête de son côté. Elles restent dans l’onglet et sont effacées quand vous le fermez.
- **Noms de fichiers** : tirés de l’URL, débarrassés des caractères spéciaux et de contrôle. Seule une extension de média est conservée (`jpg`, `png`, `gif`, `webp`, `avif`, `bmp`, `mp4`, `webm`, `mov`, `m4v`, `ogv`) ; toute autre, comme `.exe`, reçoit l’extension correspondant à son type.
- **Streaming** : `background.js` garde en mémoire les listes HLS/DASH que demande chaque onglet, et le moteur les télécharge quand yt-dlp ne connaît pas le site. Le moteur communique par Native Messaging : aucun port ouvert, et seule cette extension peut s’en servir.
- **Sécurité** : le collecteur écarte les URL qui pointent vers le réseau interne (`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*` et les hôtes sans point), sauf s’il s’agit du même hôte que la page, ainsi que les URL trop longues (plus de 8 192 caractères, 2 Mo pour les images `data:`). Une page web ne peut pas faire interroger votre routeur ou un service de métadonnées cloud par Serapeo. Seules les URL `http`, `https` et `data:image` sont acceptées.
- **Autorisations** :
  - `sidePanel` : le panneau.
  - `scripting` : injecter le collecteur dans l’onglet actif.
  - `downloads` : enregistrer les fichiers dans `Downloads/Serapeo/`.
  - `nativeMessaging` : communiquer avec le moteur sur votre machine.
  - `webRequest` : voir quelles listes vidéo la page demande. Elle ne fait qu’observer ; elle ne modifie ni ne bloque rien.
  - `storage` : garder ces listes en mémoire jusqu’au changement de page ou à la fermeture du navigateur.
  - `<all_urls>` (accès aux hôtes) : nécessaire pour relire l’onglet actif quand il change, sans que vous cliquiez sur quoi que ce soit. La contrepartie est que Serapeo peut lire toute page que vous visitez tant qu’il est installé ; il ne liste que les médias et les flux vidéo, et n’envoie rien nulle part, sauf au moteur sur votre propre machine et, pour une vidéo Instagram, son numéro à Instagram même. Avec le panneau ouvert, le moteur lit à l’avance la page de la vidéo ouverte et contacte donc ce site avant votre clic ; rien n’est enregistré tant que vous n’appuyez pas sur le bouton.
  - L’autorisation `tabs` n’est pas demandée.

</details>

<details>
<summary><b>Fichiers</b></summary>

| Fichier | Ce qu’il fait |
| --- | --- |
| `extension/manifest.json` | Manifest V3 : panneau latéral, raccourci `Alt+Shift+A` et autorisations |
| `extension/background.js` | fait ouvrir le panneau latéral par l’icône et note les listes vidéo de chaque onglet |
| `extension/motor/` | le moteur vidéo (`motor.py`) et son installateur |
| `extension/instalar.html/css/js`, `extension/instalador.js`, `extension/motor-listo.js` | la page qui active les vidéos, l’installateur qu’elle fabrique et la vérification que le moteur répond |
| `extension/tokens.css` | couleurs, typographie et ombres de toutes les pages |
| `extension/panel.html/css/js` | le panneau : filtres, vignettes, sélection, téléchargements et appels au moteur |
| `extension/medios.js` | fonctions pures : plateformes, meilleur `srcset`, type, streaming, réseau interne, tri et noms de fichiers |
| `extension/documentos.js` | reconnaît les documents à leur adresse, connaît leurs formats et vérifie que ce qui arrive est bien le fichier |
| `extension/cosecha.js` | vit dans chaque page : retient ce qui se charge au défilement et lit les chiffres de chaque carte |
| `extension/interceptor.js`, `extension/cifras.js` | sur six réseaux sociaux, lisent vues, mentions J’aime, dates et fichiers d’origine dans les réponses que le site a déjà reçues |
| `extension/zip.js` | réunit plusieurs téléchargements dans un ZIP, sans bibliothèque |
| `extension/captura.js`, `extension/jpeg.js`, `extension/pptx.js` | capturent une page ou les feuilles d’une visionneuse, les compressent sur plusieurs fils et assemblent le PDF ou le PPTX |
| `extension/recolector.js` | injecté dans la page : trouve le média ouvert et collecte chaque élément |
| `extension/fonts/` | Archivo, avec sa licence |
| `extension/iconos/` | `serapeo.svg` et les icônes PNG |
| `marca/` | logo, jetons, charte graphique et vidéo |
| `test/` | scripts unitaires, de bout en bout, sur sites réels et de captures |
| `docs/` | le [site web](https://eyver.top/p/serapeo/), les images du README (`docs/imagenes/`) et ce qui les génère (`docs/fuente/`) |

</details>

## Marque

Le Sérapéum était le temple d’Alexandrie qui abritait l’une de ses bibliothèques. Galien raconte que la ville saisissait les livres de tous les navires : l’original restait et le propriétaire recevait la copie. L’extension inverse les rôles. Le symbole est un **S** fait de deux moitiés, la copie et l’original.

<p align="center">
  <img src="docs/imagenes/paleta-en.png" alt="Palette de Serapeo : bleu sceau, encre, ciel, gris, filet, brume et blanc" width="760">
</p>

- **Fichiers** : [logo et symbole](./marca/logo) (SVG et PNG, clair, sombre et une seule encre), [jetons](./marca/tokens) (CSS et DTCG), [charte graphique, PDF en anglais](./marca/manual/serapeo-guidelines.pdf) et [annonces](./docs/imagenes/anuncios) en trois formats.
- **Couleur** : **bleu sceau** `#1735E6` pour le bouton principal, ce qui est sélectionné et les chiffres de l’original, toujours avec du blanc par-dessus. Encre `#0B1333`, ciel `#A9BAFF`, gris `#555D7A`, filet `#E2E5EE`, brume `#F0F1F5` et blanc.
- **Mode sombre** : le panneau suit le navigateur : fond `#0A0F24`, surfaces `#121833` et `#1A2140`, texte `#EEF1FF`.
- **Typographie** : Archivo. Titres en 800, très serrés. Fournie dans [`fonts/`](extension/fonts/).

## Remarques

- Le moteur vidéo s’installe une seule fois, dans votre dossier utilisateur, sous Linux, macOS ou Windows. Chrome n’autorise pas une extension à exécuter des programmes, cette étape vous revient donc : l’extension télécharge l’installateur et ouvre la page qui l’explique. D’ici là, les images et les GIF se téléchargent normalement et les vidéos demandées patientent. Testé sous Linux ; pas encore sous macOS ni Windows.
- Les vidéos protégées par DRM (Netflix, Disney+…), les diffusions en direct et les vidéos qui exigent de se connecter au site (hors Instagram) ne peuvent pas être téléchargées. Vimeo demande désormais un compte pour beaucoup de vidéos.
- Le PDF issu d’une visionneuse Scribd est fait de l’image de chaque page et de son texte. Il se lit et se fouille bien, mais ce n’est pas le fichier envoyé par l’auteur. Les pages qu’un site masque à moins de payer ne sont jamais dévoilées.
- Google Docs, Drive, Scribd, SlideShare et arXiv ont été vérifiés en conditions réelles, sans connexion, en décembre 2026. Dropbox, SharePoint et les fichiers Drive privés ne l’ont pas été. Issuu, Academia et les téléchargements plus rapides de Scribd et SlideShare n’ont été testés qu’avec des pages simulées.
- Chrome n’autorise pas la lecture de certaines pages : les paramètres, le Web Store, les PDF et la page Nouvel onglet. Le panneau le signale.
- Serapeo ne peut pas lister ce que la page ne charge jamais : un fil qui s’arrête pour demander une connexion s’arrête là. Les nombres de mentions J’aime masqués restent inconnus et passent en dernier.
- Les chiffres sur Instagram, TikTok, X, Facebook et Pinterest ont été testés avec des pages simulées, pas avec un compte connecté. YouTube, Cosmos, Dribbble, les images Pinterest et Wikimedia Commons ont été vérifiés en conditions réelles en décembre 2026.
- Instagram n’indique pas la durée d’un reel sur l’onglet des reels d’un profil : chargez d’abord l’onglet des publications, ou triez-y par vues. Les pages sans fin sont capturées jusqu’à 200 000 px, et les très hautes sortent en plusieurs images. Quand Chrome ne peut pas lire une partie d’une page (vidéo lourde ou 3D), la capture continue et cette partie est étiquetée *Aquí va el scrollytelling*.
- Un site entier, c’est ce que voit n’importe quel visiteur : pas de code serveur, pas de pages derrière un formulaire de connexion et pas de vidéo sous DRM. La fenêtre doit rester visible pendant le travail, car Chrome autorise deux captures par seconde. Ce que vous téléchargez appartient toujours à son propriétaire.
- Un ZIP contient jusqu’à 4 Go. Choisissez moins de fichiers pour les lots plus gros.
- Sur Instagram, les vidéos publiques se téléchargent sans connexion. Les photos et les comptes privés nécessitent votre session ouverte : sans elle, le site répond 401. Le test automatisé utilise une page simulée ; le site réel a été vérifié avec cinq reels publics en 1080p et peut changer sans préavis.
- Panneau latéral : les tests de bout en bout et les captures ont été faits avec l’extension chargée dans Chromium.

## Contribuer

Vous avez trouvé une page où Serapeo rate quelque chose ? [Ouvrez un ticket](https://github.com/eyverode/serapeo/issues) avec son adresse. Les pull requests sont les bienvenues ; lancez d’abord les tests unitaires. La marche à suivre est dans le [guide de contribution](CONTRIBUTING.md). Pour signaler une vulnérabilité, suivez la [politique de sécurité](SECURITY.md) : en privé, jamais dans un ticket.

## Licence

Serapeo est distribué sous licence [MIT](LICENSE).

## Remerciements

- [yt-dlp](https://github.com/yt-dlp/yt-dlp) et [ffmpeg](https://ffmpeg.org/) pour la vidéo. L’installateur les télécharge ; ils ne sont pas dans ce dépôt.
- Archivo est une police libre ([SIL OFL](extension/fonts/OFL-archivo.txt)).
- Musique du film : « Neon Laser Horizon » de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), raccourcie et mixée avec voix et effets. Narration réalisée avec ElevenLabs.
- La barre de verre du site web utilise `svgGlass` de Liquid Glass ([MIT](docs/licenses/liquid-glass-MIT.txt)).
- Les captures d’écran sont de vraies captures de pages publiques : Wikipédia (photo d’un paon par Wilfredo Rodríguez, CC0), la chaîne Blender sur YouTube et des photos d’Islande de [commons.wikimedia.org](https://commons.wikimedia.org/wiki/Commons:Featured_pictures/Places/Natural/Iceland) par Chmee2 (CC BY 3.0), Ira Goldstein (CC BY-SA 3.0), Jakub Hałun (CC BY 4.0), Martin Falbisoner (CC BY-SA 4.0), Roger McLassus (CC BY-SA 3.0), ThibautRe (CC BY-SA 4.0), Bar Harel (CC BY-SA 4.0), Villy Fink Isaksen (CC BY-SA 4.0). Les autres photos du site web et de la vidéo sont dans le domaine public ou sous CC0.

## Historique des étoiles

<a href="https://www.star-history.com/?repos=eyverode%2Fserapeo&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
   <img alt="Historique des étoiles" src="https://api.star-history.com/chart?repos=eyverode/serapeo&type=date&legend=bottom-right" />
 </picture>
</a>
